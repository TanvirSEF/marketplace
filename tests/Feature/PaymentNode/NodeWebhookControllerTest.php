<?php

namespace Tests\Feature\PaymentNode;

use App\Modules\Order\Services\StripeService;
use App\Modules\Order\Services\WompiService;
use App\Modules\PaymentNode\Models\NodePayment;
use App\Modules\PaymentNode\Services\HmacService;
use App\Modules\PaymentNode\Services\DevNodeService;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class NodeWebhookControllerTest extends TestCase
{
    use DatabaseMigrations;

    private HmacService $hmacService;

    protected function setUp(): void
    {
        parent::setUp();

        Config::set('devnode.enabled', true);
        Config::set('devnode.api_key', 'test-node-api-key-hmac-shared-secret');

        $this->hmacService = new HmacService();
    }

    // ─── Helpers ───────────────────────────────────────────────────

    private function makeEvent(string $type, array $objectData): object
    {
        // Use stdClass to avoid Stripe SDK declared-property shadowing issues
        return json_decode(json_encode([
            'id' => 'evt_test_' . $type,
            'type' => $type,
            'data' => [
                'object' => $objectData,
            ],
        ]));
    }

    private function mockStripeService(object $event): void
    {
        $mockStripeService = $this->createMock(StripeService::class);
        $mockStripeService->method('constructWebhookEvent')->willReturn($event);
        $this->app->instance(StripeService::class, $mockStripeService);
    }

    private function mockNodeServiceReturnsTrue(): void
    {
        $mockNodeService = $this->createMock(DevNodeService::class);
        $mockNodeService->method('sendStatusToHub')->willReturn(true);
        $this->app->instance(DevNodeService::class, $mockNodeService);
    }

    private function createProcessingPayment(array $overrides = []): NodePayment
    {
        return NodePayment::create(array_merge([
            'hub_order_id' => 500,
            'gateway' => 'stripe',
            'amount' => 29.99,
            'currency' => 'USD',
            'product_title' => 'Webhook Test Product',
            'customer_email' => 'buyer@example.com',
            'webhook_url' => 'https://devpay.co/api/v1/sync-tracking',
            'status' => 'processing',
            'session_id' => 'cs_test_123',
        ], $overrides));
    }

    private function postWebhook(object $event): \Illuminate\Testing\TestResponse
    {
        return $this->postJson('/webhook/node/stripe', (array) $event, [
            'Stripe-Signature' => 't=1234,v1=abc',
        ]);
    }

    // ─── checkout.session.completed ────────────────────────────────

    public function test_checkout_completed_marks_payment_completed_and_notifies_hub(): void
    {
        $payment = $this->createProcessingPayment();

        $event = $this->makeEvent('checkout.session.completed', [
            'id' => 'cs_test_123',
            'metadata' => ['node_payment_id' => (string) $payment->id],
            'payment_intent' => 'pi_completed_123',
        ]);
        $this->mockStripeService($event);
        $this->mockNodeServiceReturnsTrue();

        $response = $this->postWebhook($event);

        $response->assertOk()->assertJson(['status' => 'success']);

        $fresh = $payment->fresh();
        $this->assertEquals('completed', $fresh->status);
        $this->assertEquals('pi_completed_123', $fresh->payment_id);
        $this->assertNotNull($fresh->paid_at);
    }

    public function test_checkout_completed_without_node_payment_id_skips(): void
    {
        $payment = $this->createProcessingPayment();

        $event = $this->makeEvent('checkout.session.completed', [
            'id' => 'cs_test_123',
            'metadata' => new \stdClass(),
        ]);
        $this->mockStripeService($event);

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $this->assertEquals('processing', $payment->fresh()->status);
    }

    public function test_checkout_completed_with_unknown_node_payment_id_skips(): void
    {
        $payment = $this->createProcessingPayment();

        $event = $this->makeEvent('checkout.session.completed', [
            'id' => 'cs_test_123',
            'metadata' => ['node_payment_id' => '99999'],
        ]);
        $this->mockStripeService($event);

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $this->assertEquals('processing', $payment->fresh()->status);
    }

    public function test_checkout_completed_idempotent_when_already_completed(): void
    {
        $payment = $this->createProcessingPayment();
        $payment->markCompleted('pi_original', 'ch_original');

        $event = $this->makeEvent('checkout.session.completed', [
            'id' => 'cs_test_123',
            'metadata' => ['node_payment_id' => (string) $payment->id],
            'payment_intent' => 'pi_duplicate',
        ]);
        $this->mockStripeService($event);
        $this->mockNodeServiceReturnsTrue();

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $fresh = $payment->fresh();
        $this->assertEquals('pi_original', $fresh->payment_id);
        $this->assertEquals('ch_original', $fresh->transaction_id);
    }

    // ─── checkout.session.expired ─────────────────────────────────

    public function test_checkout_expired_marks_payment_failed(): void
    {
        $payment = $this->createProcessingPayment();

        $event = $this->makeEvent('checkout.session.expired', [
            'id' => 'cs_test_123',
            'metadata' => ['node_payment_id' => (string) $payment->id],
        ]);
        $this->mockStripeService($event);
        $this->mockNodeServiceReturnsTrue();

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $this->assertEquals('failed', $payment->fresh()->status);
    }

    public function test_checkout_expired_skips_completed_payment(): void
    {
        $payment = $this->createProcessingPayment();
        $payment->markCompleted('pi_done', 'ch_done');

        $event = $this->makeEvent('checkout.session.expired', [
            'id' => 'cs_test_123',
            'metadata' => ['node_payment_id' => (string) $payment->id],
        ]);
        $this->mockStripeService($event);

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $this->assertEquals('completed', $payment->fresh()->status);
    }

    // ─── payment_intent.succeeded ─────────────────────────────────

    public function test_payment_intent_succeeded_updates_payment_id_and_marks_completed(): void
    {
        $payment = $this->createProcessingPayment();

        $event = $this->makeEvent('payment_intent.succeeded', [
            'id' => 'pi_test_456',
            'metadata' => ['node_payment_id' => (string) $payment->id],
            'latest_charge' => 'ch_test_789',
        ]);
        $this->mockStripeService($event);
        $this->mockNodeServiceReturnsTrue();

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $fresh = $payment->fresh();
        $this->assertEquals('completed', $fresh->status);
        $this->assertEquals('pi_test_456', $fresh->payment_id);
        $this->assertEquals('ch_test_789', $fresh->transaction_id);
    }

    public function test_payment_intent_succeeded_skips_if_already_completed(): void
    {
        $payment = $this->createProcessingPayment();
        $payment->markCompleted('pi_first', 'ch_first');

        $event = $this->makeEvent('payment_intent.succeeded', [
            'id' => 'pi_late',
            'metadata' => ['node_payment_id' => (string) $payment->id],
            'latest_charge' => 'ch_late',
        ]);
        $this->mockStripeService($event);

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $fresh = $payment->fresh();
        $this->assertEquals('pi_first', $fresh->payment_id);
        $this->assertEquals('ch_first', $fresh->transaction_id);
    }

    // ─── payment_intent.payment_failed ────────────────────────────

    public function test_payment_intent_failed_marks_payment_failed(): void
    {
        $payment = $this->createProcessingPayment();

        $event = $this->makeEvent('payment_intent.payment_failed', [
            'id' => 'pi_failed',
            'metadata' => ['node_payment_id' => (string) $payment->id],
            'last_payment_error' => ['message' => 'Card declined'],
        ]);
        $this->mockStripeService($event);
        $this->mockNodeServiceReturnsTrue();

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $this->assertEquals('failed', $payment->fresh()->status);
    }

    // ─── charge.refunded ──────────────────────────────────────────

    public function test_charge_refunded_marks_payment_refunded(): void
    {
        $payment = $this->createProcessingPayment();
        $payment->markCompleted('pi_refund_me', 'ch_refund_me');

        $event = $this->makeEvent('charge.refunded', [
            'id' => 'ch_refund_test',
            'payment_intent' => 'pi_refund_me',
        ]);
        $this->mockStripeService($event);
        $this->mockNodeServiceReturnsTrue();

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $this->assertEquals('refunded', $payment->fresh()->status);
    }

    public function test_charge_refunded_with_unknown_payment_intent_skips(): void
    {
        $payment = $this->createProcessingPayment();
        $payment->markCompleted('pi_known', 'ch_known');

        $event = $this->makeEvent('charge.refunded', [
            'id' => 'ch_orphan',
            'payment_intent' => 'pi_unknown',
        ]);
        $this->mockStripeService($event);

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);

        $this->assertEquals('completed', $payment->fresh()->status);
    }

    // ─── Stripe signature verification ────────────────────────────

    public function test_invalid_payload_returns_400(): void
    {
        $mockStripeService = $this->createMock(StripeService::class);
        $mockStripeService->method('constructWebhookEvent')
            ->willThrowException(new \UnexpectedValueException('Invalid payload'));
        $this->app->instance(StripeService::class, $mockStripeService);

        $this->postJson('/webhook/node/stripe', ['invalid' => 'data'], [
            'Stripe-Signature' => 't=bad,v1=bad',
        ])->assertStatus(400)
            ->assertJson(['error' => 'Invalid payload']);
    }

    public function test_invalid_signature_returns_400(): void
    {
        $mockStripeService = $this->createMock(StripeService::class);
        $mockStripeService->method('constructWebhookEvent')
            ->willThrowException(new \Stripe\Exception\SignatureVerificationException('Invalid signature', 0));
        $this->app->instance(StripeService::class, $mockStripeService);

        $this->postJson('/webhook/node/stripe', ['some' => 'data'], [
            'Stripe-Signature' => 't=bad,v1=bad',
        ])->assertStatus(400)
            ->assertJson(['error' => 'Invalid signature']);
    }

    // ─── Unhandled event type ─────────────────────────────────────

    public function test_unhandled_event_type_returns_success(): void
    {
        $event = $this->makeEvent('review.opened', ['id' => 'rev_123']);
        $this->mockStripeService($event);

        $this->postWebhook($event)->assertOk()->assertJson(['status' => 'success']);
    }

    // ─── Error handling ───────────────────────────────────────────

    public function test_exception_during_handling_returns_error_logged(): void
    {
        $payment = $this->createProcessingPayment();

        $event = $this->makeEvent('checkout.session.completed', [
            'id' => 'cs_test_error',
            'metadata' => ['node_payment_id' => (string) $payment->id],
            'payment_intent' => 'pi_error',
        ]);
        $this->mockStripeService($event);

        $mockNodeService = $this->createMock(DevNodeService::class);
        $mockNodeService->method('sendStatusToHub')
            ->willThrowException(new \RuntimeException('Hub unreachable'));
        $this->app->instance(DevNodeService::class, $mockNodeService);

        // Should return 200 with error_logged (not 500) to prevent Stripe retries
        $this->postWebhook($event)
            ->assertOk()
            ->assertJson(['status' => 'error_logged']);

        // Payment should still be marked completed (markCompleted runs before sendStatusToHub)
        $this->assertEquals('completed', $payment->fresh()->status);
    }

    // ─── Hub forwarding verified ─────────────────────────────────

    public function test_completed_checkout_forwards_to_hub(): void
    {
        Http::fake([
            'devpay.co/*' => Http::response(['success' => true], 200),
        ]);

        $payment = $this->createProcessingPayment();

        $event = $this->makeEvent('checkout.session.completed', [
            'id' => 'cs_test_hub',
            'metadata' => ['node_payment_id' => (string) $payment->id],
            'payment_intent' => 'pi_hub_test',
        ]);
        $this->mockStripeService($event);

        // Use the real DevNodeService so we can verify the HTTP call
        $this->app->instance(DevNodeService::class, new DevNodeService($this->hmacService, $this->createMock(WompiService::class)));

        $this->postWebhook($event)->assertOk();

        Http::assertSent(function ($request) {
            $data = json_decode($request->body(), true);
            return $request->method() === 'POST'
                && isset($data['status'])
                && $data['status'] === 'completed';
        });
    }
}
