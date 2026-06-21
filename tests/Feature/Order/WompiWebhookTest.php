<?php

namespace Tests\Feature\Order;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Services\WompiService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

class WompiWebhookTest extends TestCase
{
    use RefreshDatabase;

    private Order $order;

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.wompi.enabled' => true]);
        config(['services.wompi.mode' => 'test']);
        config(['services.wompi.public_key' => 'pub_test_51234567890abcdefghijk']);
        config(['services.wompi.private_key' => 'prv_test_51234567890abcdefghijk']);
        config(['services.wompi.webhook_secret' => 'test_events_secret_12345']);

        $this->order = Order::factory()->create([
            'status' => 'pending',
            'total' => 50.00,
            'currency' => 'USD',
            'billing_email' => 'buyer@example.com',
        ]);
    }

    private function computeSignature(array $transaction): string
    {
        $properties = [
            $transaction['id'],
            $transaction['status'],
            $transaction['amount_in_cents'],
            $transaction['reference'],
            $transaction['currency'],
        ];

        return hash('sha256', implode('', $properties) . config('services.wompi.webhook_secret'));
    }

    private function makePayload(string $status, ?string $reference = null): array
    {
        $reference = $reference ?? $this->order->order_number;
        $transaction = [
            'id' => 'txn_test_' . uniqid(),
            'status' => $status,
            'amount_in_cents' => 5000,
            'reference' => $reference,
            'currency' => 'USD',
        ];

        return [
            'event' => 'transaction.updated',
            'data' => ['transaction' => $transaction],
            'transaction' => $transaction,
        ];
    }

    private function postWebhook(array $payload, ?string $signature = null): \Illuminate\Testing\TestResponse
    {
        $transaction = $payload['data']['transaction'] ?? $payload['transaction'] ?? [];
        $signature = $signature ?? $this->computeSignature($transaction);

        return $this->postJson('/webhook/wompi', $payload, [
            'X-Wompi-Signature' => $signature,
        ]);
    }

    // ============================================================
    // Signature verification
    // ============================================================

    public function test_webhook_rejects_invalid_signature(): void
    {
        $payload = $this->makePayload('APPROVED');

        $response = $this->postWebhook($payload, 'invalid_signature_value');

        $response->assertStatus(400)
            ->assertJson(['error' => 'Invalid signature']);
    }

    public function test_webhook_accepts_valid_signature(): void
    {
        $payload = $this->makePayload('APPROVED');

        $response = $this->postWebhook($payload);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);
    }

    // ============================================================
    // Transaction approved
    // ============================================================

    public function test_webhook_processes_approved_transaction(): void
    {
        $payload = $this->makePayload('APPROVED');

        $response = $this->postWebhook($payload);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->order->refresh();
        $this->assertEquals('processing', $this->order->status);
        $this->assertEquals('wompi', $this->order->payment_method);
        $this->assertNotNull($this->order->paid_at);
    }

    public function test_webhook_approved_marks_order_as_paid(): void
    {
        $this->assertEquals('pending', $this->order->status);
        $this->assertNull($this->order->paid_at);

        $payload = $this->makePayload('APPROVED');
        $this->postWebhook($payload);

        $this->order->refresh();
        $this->assertNotNull($this->order->payment_intent_id);
        $this->assertNotNull($this->order->transaction_id);
    }

    public function test_webhook_does_not_reprocess_already_paid_order(): void
    {
        // Mark order as already paid
        $this->order->update([
            'status' => 'processing',
            'payment_method' => 'wompi',
            'paid_at' => now()->subHour(),
        ]);

        $payload = $this->makePayload('APPROVED');
        $this->postWebhook($payload);

        // Status should remain the same (not error out)
        $this->order->refresh();
        $this->assertEquals('processing', $this->order->status);
    }

    // ============================================================
    // Transaction declined
    // ============================================================

    public function test_webhook_declined_updates_order_to_failed(): void
    {
        $payload = $this->makePayload('DECLINED');

        $response = $this->postWebhook($payload);

        $response->assertStatus(200);

        $this->order->refresh();
        $this->assertEquals('failed', $this->order->status);
    }

    public function test_webhook_lowercase_declined_updates_order_to_failed(): void
    {
        $payload = $this->makePayload('declined');

        $response = $this->postWebhook($payload);

        $response->assertStatus(200);

        $this->order->refresh();
        $this->assertEquals('failed', $this->order->status);
    }

    // ============================================================
    // Transaction voided / refunded
    // ============================================================

    public function test_webhook_voided_updates_order_to_refunded(): void
    {
        $this->order->update(['status' => 'processing']);

        $payload = $this->makePayload('VOIDED');

        $response = $this->postWebhook($payload);

        $response->assertStatus(200);

        $this->order->refresh();
        $this->assertEquals('refunded', $this->order->status);
    }

    public function test_webhook_refunded_updates_order_to_refunded(): void
    {
        $this->order->update(['status' => 'processing']);

        $payload = $this->makePayload('REFUNDED');

        $response = $this->postWebhook($payload);

        $response->assertStatus(200);

        $this->order->refresh();
        $this->assertEquals('refunded', $this->order->status);
    }

    // ============================================================
    // Edge cases
    // ============================================================

    public function test_webhook_handles_unknown_status(): void
    {
        $payload = $this->makePayload('PENDING');

        $response = $this->postWebhook($payload);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        // Order status should remain unchanged
        $this->order->refresh();
        $this->assertEquals('pending', $this->order->status);
    }

    public function test_webhook_handles_missing_reference(): void
    {
        $transaction = [
            'id' => 'txn_test_noref',
            'status' => 'APPROVED',
            'amount_in_cents' => 5000,
            'reference' => null,
            'currency' => 'USD',
        ];

        $payload = [
            'event' => 'transaction.updated',
            'data' => ['transaction' => $transaction],
            'transaction' => $transaction,
        ];

        $response = $this->postWebhook($payload);

        $response->assertStatus(200);
        // Order should not be affected
        $this->order->refresh();
        $this->assertEquals('pending', $this->order->status);
    }

    public function test_webhook_handles_unknown_reference(): void
    {
        $payload = $this->makePayload('APPROVED', 'NONEXISTENT-REF-001');

        $response = $this->postWebhook($payload);

        $response->assertStatus(200);
        // Our order should not be affected
        $this->order->refresh();
        $this->assertEquals('pending', $this->order->status);
    }

    public function test_webhook_handles_unknown_event_type(): void
    {
        $transaction = [
            'id' => 'txn_test_123',
            'status' => 'APPROVED',
            'amount_in_cents' => 5000,
            'reference' => $this->order->order_number,
            'currency' => 'USD',
        ];

        $payload = [
            'event' => 'some.unknown.event',
            'data' => ['transaction' => $transaction],
            'transaction' => $transaction,
        ];

        $response = $this->postWebhook($payload);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        // Order should not be affected (unhandled event type)
        $this->order->refresh();
        $this->assertEquals('pending', $this->order->status);
    }

    public function test_webhook_handles_transaction_updated_type_variant(): void
    {
        // Wompi may send TRANSACTION_UPDATED (uppercase) or transaction.updated
        $payload = $this->makePayload('APPROVED');
        $payload['event'] = 'TRANSACTION_UPDATED';

        $response = $this->postWebhook($payload);

        $response->assertStatus(200);

        $this->order->refresh();
        $this->assertEquals('processing', $this->order->status);
    }

    public function test_webhook_returns_200_on_internal_error_to_prevent_retries(): void
    {
        // Create a scenario that causes an internal error by using a deleted order
        $this->order->delete();

        $payload = $this->makePayload('APPROVED');

        // Should still return 200 (not 500) to prevent Wompi retries
        $response = $this->postWebhook($payload);
        $response->assertStatus(200);
    }

    public function test_webhook_handles_missing_transaction_data(): void
    {
        $payload = [
            'event' => 'transaction.updated',
            'data' => [],
        ];

        $signature = hash('sha256', '' . config('services.wompi.webhook_secret'));

        $response = $this->postJson('/webhook/wompi', $payload, [
            'X-Wompi-Signature' => $signature,
        ]);

        $response->assertStatus(200);
    }
}
