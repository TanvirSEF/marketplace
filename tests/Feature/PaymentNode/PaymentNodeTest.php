<?php

namespace Tests\Feature\PaymentNode;

use App\Modules\Order\Services\WompiService;
use App\Modules\PaymentNode\Models\NodePayment;
use App\Modules\PaymentNode\Services\HmacService;
use App\Modules\PaymentNode\Services\DevNodeService;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Stripe\StripeClient;
use Tests\TestCase;

class PaymentNodeTest extends TestCase
{
    use DatabaseMigrations;

    private string $testApiKey = 'test-node-api-key-hmac-shared-secret';
    private HmacService $hmacService;

    protected function setUp(): void
    {
        parent::setUp();

        Config::set('devnode.enabled', true);
        Config::set('devnode.api_key', $this->testApiKey);
        Config::set('devnode.supported_gateways', ['stripe']);

        $this->hmacService = new HmacService();
    }

    private function signPayload(array $payload): string
    {
        return $this->hmacService->generateSignature($payload, $this->testApiKey);
    }

    // ─── Ping ───────────────────────────────────────────────────────

    public function test_ping_returns_ok(): void
    {
        $response = $this->getJson('/wp-json/devnode/v1/ping');

        $response->assertOk()
            ->assertJson(['status' => 'ok'])
            ->assertJsonStructure(['status', 'timestamp']);
    }

    // ─── HMAC Verification ──────────────────────────────────────────

    public function test_stripe_pay_requires_hmac_signature(): void
    {
        $response = $this->postJson('/wp-json/devnode/v1/stripe/pay', [
            'order_id' => '1',
            'amount' => '99.99',
            'currency' => 'USD',
            'product_title' => 'Test',
            'customer_email' => 'test@example.com',
            'webhook_url' => 'https://example.com/sync',
        ]);

        $response->assertStatus(401)
            ->assertJson(['success' => false, 'error' => 'Signature required']);
    }

    public function test_stripe_pay_rejects_invalid_signature(): void
    {
        $response = $this->postJson('/wp-json/devnode/v1/stripe/pay', [
            'order_id' => '1',
            'amount' => '99.99',
            'currency' => 'USD',
            'product_title' => 'Test',
            'customer_email' => 'test@example.com',
            'webhook_url' => 'https://example.com/sync',
        ], ['X-Dev-Signature' => 'invalid-hmac-signature']);

        $response->assertStatus(401)
            ->assertJson(['success' => false, 'error' => 'Invalid signature']);
    }

    public function test_stripe_pay_accepts_valid_signature(): void
    {
        $payload = [
            'order_id' => '42',
            'amount' => '49.99',
            'currency' => 'USD',
            'product_title' => 'Digital Download',
            'customer_email' => 'buyer@example.com',
            'customer_name' => 'John Doe',
            'return_url' => 'https://example.com/success',
            'cancel_url' => 'https://example.com/cancel',
            'webhook_url' => 'https://devpay.co/api/v1/sync-tracking',
        ];

        $response = $this->postJson('/wp-json/devnode/v1/stripe/pay', $payload, [
            'X-Dev-Signature' => $this->signPayload($payload),
        ]);

        // HMAC passed (not 401); will be 503 since fake Stripe key can't create sessions
        $this->assertNotEquals(401, $response->status());
    }

    public function test_stripe_pay_with_mock_creates_node_payment_and_returns_checkout_url(): void
    {
        $payload = [
            'order_id' => '55',
            'amount' => '29.99',
            'currency' => 'USD',
            'product_title' => 'Premium Plugin',
            'customer_email' => 'buyer@example.com',
            'customer_name' => 'Jane Doe',
            'return_url' => 'https://example.com/success',
            'cancel_url' => 'https://example.com/cancel',
            'webhook_url' => 'https://devpay.co/api/v1/sync-tracking',
        ];

        // Mock StripeClient
        $mockStripe = $this->createMock(StripeClient::class);
        $mockSessionService = $this->createMock(\Stripe\Service\Checkout\SessionService::class);
        $mockSession = new \Stripe\Checkout\Session([
            'id' => 'cs_test_mock123',
            'payment_intent' => 'pi_test_mock456',
        ]);
        $mockSession->url = 'https://checkout.stripe.com/c/cs_test_mock123';

        $mockSessionService->method('create')->willReturn($mockSession);
        // Wire up the mock via a wrapper object
        $mockStripe->checkout = new class($mockSessionService) {
            public \Stripe\Service\Checkout\SessionService $sessions;
            public function __construct($s) { $this->sessions = $s; }
        };

        $this->app->instance(StripeClient::class, $mockStripe);
        $this->app->instance(
            DevNodeService::class,
            new DevNodeService($this->hmacService, $this->createMock(WompiService::class), $mockStripe)
        );

        $response = $this->postJson('/wp-json/devnode/v1/stripe/pay', $payload, [
            'X-Dev-Signature' => $this->signPayload($payload),
        ]);

        $response->assertOk()->assertJson([
            'payment_url' => 'https://checkout.stripe.com/c/cs_test_mock123',
            'session_id' => 'cs_test_mock123',
        ]);

        $this->assertDatabaseHas('node_payments', [
            'hub_order_id' => 55,
            'gateway' => 'stripe',
            'amount' => '29.99',
            'session_id' => 'cs_test_mock123',
            'status' => 'processing',
            'customer_email' => 'buyer@example.com',
        ]);
    }

    // ─── PayPal / Custom stubs ───────────────────────────────────────

    public function test_paypal_pay_rejects_invalid_signature(): void
    {
        $response = $this->postJson('/wp-json/devnode/v1/paypal/pay', [
            'order_id' => '1', 'amount' => '99.99', 'currency' => 'USD',
            'product_title' => 'Test', 'customer_email' => 'test@example.com',
            'webhook_url' => 'https://example.com/sync',
        ], ['X-Dev-Signature' => 'invalid']);

        $response->assertStatus(401);
    }

    public function test_custom_pay_rejects_invalid_signature(): void
    {
        $response = $this->postJson('/wp-json/devnode/v1/custom/pay', [
            'order_id' => '1', 'amount' => '99.99', 'currency' => 'USD',
            'product_title' => 'Test', 'customer_email' => 'test@example.com',
            'webhook_url' => 'https://example.com/sync',
        ], ['X-Dev-Signature' => 'invalid']);

        $response->assertStatus(401);
    }

    // ─── Validation ─────────────────────────────────────────────────

    public function test_stripe_pay_validates_required_fields(): void
    {
        $response = $this->postJson('/wp-json/devnode/v1/stripe/pay',
            ['order_id' => '1'],
            ['X-Dev-Signature' => $this->signPayload(['order_id' => '1'])]
        );

        $response->assertStatus(422);
    }

    // ─── Config ─────────────────────────────────────────────────────

    public function test_config_returns_supported_gateways(): void
    {
        $response = $this->getJson('/wp-json/devnode/v1/config', [
            'X-Dev-Signature' => $this->signPayload([]),
        ]);

        $response->assertOk()->assertJson([
            'gateways' => ['stripe'],
            'currency' => 'USD',
        ]);
    }

    // ─── Disabled ───────────────────────────────────────────────────

    public function test_routes_not_available_when_disabled(): void
    {
        Config::set('devnode.enabled', false);

        $this->getJson('/wp-json/devnode/v1/ping')->assertStatus(404);
    }

    // ─── NodePayment Model ──────────────────────────────────────────

    public function test_node_payment_creation_and_scopes(): void
    {
        NodePayment::create([
            'hub_order_id' => 100, 'gateway' => 'stripe', 'amount' => 99.99,
            'currency' => 'USD', 'product_title' => 'Test Product',
            'customer_email' => 'test@example.com',
            'webhook_url' => 'https://devpay.co/api/v1/sync-tracking',
            'status' => 'pending',
        ]);
        NodePayment::create([
            'hub_order_id' => 101, 'gateway' => 'paypal', 'amount' => 50.00,
            'currency' => 'USD', 'webhook_url' => 'https://example.com/sync',
            'status' => 'completed',
        ]);
        NodePayment::factory()->create(['hub_order_id' => 999, 'status' => 'pending']);

        $this->assertDatabaseHas('node_payments', ['hub_order_id' => 100, 'status' => 'pending']);
        $this->assertCount(2, NodePayment::byGateway('stripe')->get());
        $this->assertCount(2, NodePayment::pending()->get());
        $this->assertEquals(999, NodePayment::byHubOrderId(999)->first()->hub_order_id);

        $p = NodePayment::where('hub_order_id', 100)->first();
        $this->assertTrue($p->isPending());
        $this->assertFalse($p->isCompleted());
    }

    public function test_node_payment_status_transitions(): void
    {
        $payment = NodePayment::create([
            'hub_order_id' => 110, 'gateway' => 'stripe', 'amount' => 50.00,
            'currency' => 'USD', 'webhook_url' => 'https://example.com/sync',
        ]);

        $payment->markCompleted('pi_abc', 'ch_xyz');
        $this->assertEquals('completed', $payment->fresh()->status);
        $this->assertNotNull($payment->fresh()->paid_at);
        $this->assertEquals('pi_abc', $payment->fresh()->payment_id);
        $this->assertEquals('ch_xyz', $payment->fresh()->transaction_id);

        $payment->fresh()->markRefunded();
        $this->assertEquals('refunded', $payment->fresh()->status);

        $payment2 = NodePayment::create([
            'hub_order_id' => 111, 'gateway' => 'stripe', 'amount' => 25.00,
            'currency' => 'USD', 'webhook_url' => 'https://example.com/sync',
        ]);
        $payment2->markFailed();
        $this->assertEquals('failed', $payment2->fresh()->status);
    }

    // ─── Send Status to Hub ─────────────────────────────────────────

    public function test_send_status_to_hub_sends_signed_request(): void
    {
        Http::fake([
            'devpay.co/*' => Http::response(['success' => true], 200),
        ]);

        $payment = NodePayment::create([
            'hub_order_id' => 200, 'gateway' => 'stripe', 'amount' => 75.00,
            'currency' => 'USD', 'webhook_url' => 'https://devpay.co/api/v1/sync-tracking',
            'status' => 'completed', 'payment_id' => 'pi_test', 'transaction_id' => 'ch_test',
        ]);

        $service = new DevNodeService($this->hmacService, $this->createMock(WompiService::class));
        $this->assertTrue($service->sendStatusToHub($payment));

        Http::assertSent(function ($request) {
            $this->assertEquals('POST', $request->method());
            $data = json_decode($request->body(), true);
            $this->assertEquals(200, $data['order_id']);
            $this->assertEquals('completed', $data['status']);
            $this->assertEquals('pi_test', $data['payment_id']);
            $this->assertEquals('ch_test', $data['transaction_id']);

            // Verify HMAC signature
            $expected = $this->hmacService->generateSignature($data, $this->testApiKey);
            $this->assertEquals($expected, $request->header('X-Dev-Signature')[0]);
            return true;
        });
    }

    public function test_send_status_to_hub_handles_hub_failure(): void
    {
        Http::fake(['*' => Http::response(['error' => 'Not found'], 404)]);

        $payment = NodePayment::create([
            'hub_order_id' => 201, 'gateway' => 'stripe', 'amount' => 10.00,
            'currency' => 'USD', 'webhook_url' => 'https://devpay.co/api/v1/sync-tracking',
            'status' => 'failed',
        ]);

        $this->assertFalse((new DevNodeService($this->hmacService, $this->createMock(WompiService::class)))->sendStatusToHub($payment));
    }

    public function test_send_status_to_hub_handles_connection_error(): void
    {
        Http::fake(fn () => throw new \RuntimeException('Connection refused'));

        $payment = NodePayment::create([
            'hub_order_id' => 202, 'gateway' => 'stripe', 'amount' => 10.00,
            'currency' => 'USD', 'webhook_url' => 'https://devpay.co/api/v1/sync-tracking',
            'status' => 'completed', 'payment_id' => 'pi_test', 'transaction_id' => 'ch_test',
        ]);

        $this->assertFalse((new DevNodeService($this->hmacService, $this->createMock(WompiService::class)))->sendStatusToHub($payment));
    }

    // ─── Hub payload audit trail ───────────────────────────────────

    public function test_hub_payload_stored_for_audit(): void
    {
        $payload = [
            'order_id' => '66',
            'amount' => '39.99',
            'currency' => 'USD',
            'product_title' => 'Enterprise License',
            'customer_email' => 'client@example.com',
            'webhook_url' => 'https://devpay.co/api/v1/sync-tracking',
        ];

        $mockStripe = $this->createMock(StripeClient::class);
        $mockSess = $this->createMock(\Stripe\Service\Checkout\SessionService::class);
        $mockSessionAudit = new \Stripe\Checkout\Session([
            'id' => 'cs_audit',
            'payment_intent' => 'pi_audit',
        ]);
        $mockSessionAudit->url = 'https://checkout.stripe.com/c/cs_audit';

        $mockSess->method('create')->willReturn($mockSessionAudit);
        $mockStripe->checkout = new class($mockSess) {
            public \Stripe\Service\Checkout\SessionService $sessions;
            public function __construct($s) { $this->sessions = $s; }
        };

        $this->app->instance(DevNodeService::class, new DevNodeService($this->hmacService, $this->createMock(WompiService::class), $mockStripe));

        $this->postJson('/wp-json/devnode/v1/stripe/pay', $payload, [
            'X-Dev-Signature' => $this->signPayload($payload),
        ])->assertOk();

        $np = NodePayment::where('hub_order_id', 66)->first();
        $this->assertNotNull($np);
        $this->assertEquals('Enterprise License', $np->hub_payload['product_title']);
        $this->assertEquals('client@example.com', $np->hub_payload['customer_email']);
    }
}
