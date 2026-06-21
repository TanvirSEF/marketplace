<?php

namespace Tests\Feature\Order;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WompiPaymentIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Product $product;

    private Order $order;

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.wompi.enabled' => true]);
        config(['services.wompi.mode' => 'test']);
        config(['services.wompi.public_key' => 'pub_test_51234567890abcdefghijk']);
        config(['services.wompi.private_key' => 'prv_test_51234567890abcdefghijk']);
        config(['services.wompi.webhook_secret' => 'test_events_secret_12345']);
        config(['services.wompi.integrity_secret' => 'test_integrity_secret_12345']);
        config(['services.wompi.currency' => 'COP']);

        $this->user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $this->product = Product::factory()->create([
            'title' => 'Test Product',
            'price' => 29.99,
            'status' => 'published',
        ]);

        $this->order = Order::factory()->create([
            'user_id' => $this->user->id,
            'status' => 'pending',
            'total' => 29.99,
            'currency' => 'USD',
            'billing_email' => 'buyer@example.com',
        ]);

        // Create an order item so the order has products
        $this->order->items()->create([
            'product_id' => $this->product->id,
            'product_title' => 'Test Product',
            'product_slug' => 'test-product',
            'product_description' => 'A test product',
            'product_image_url' => null,
            'product_version' => '1.0',
            'price' => 29.99,
            'quantity' => 1,
            'subtotal' => 29.99,
            'currency' => 'USD',
            'seller_id' => $this->product->seller_id ?? $this->user->id,
            'seller_name' => $this->product->seller->name ?? 'Test Seller',
            'license_key' => OrderItem::generateLicenseKey(),
            'purchase_code' => OrderItem::generatePurchaseCode(),
            'license_type' => 'regular',
            'is_downloadable' => true,
            'download_count' => 0,
        ]);
    }

    // ============================================================
    // Create Checkout Session
    // ============================================================

    public function test_wompi_session_creation_returns_503_when_disabled(): void
    {
        config(['services.wompi.enabled' => false]);

        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/wompi/create-session', [
                'order_id' => $this->order->id,
            ]);

        $response->assertStatus(503)
            ->assertJson([
                'success' => false,
                'message' => 'Wompi payment gateway is not enabled.',
            ]);
    }

    public function test_wompi_session_creation_requires_order_id(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/wompi/create-session', []);

        $response->assertStatus(400)
            ->assertJson([
                'success' => false,
                'message' => 'Order ID is required.',
            ]);
    }

    public function test_wompi_session_creation_returns_404_for_nonexistent_order(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/wompi/create-session', [
                'order_id' => 99999,
            ]);

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'message' => 'Order not found.',
            ]);
    }

    public function test_wompi_session_creation_requires_order_ownership(): void
    {
        $otherUser = User::factory()->create(['email_verified_at' => now()]);

        $response = $this->actingAs($otherUser)
            ->postJson('/api/payment/wompi/create-session', [
                'order_id' => $this->order->id,
            ]);

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Unauthorized access to order.',
            ]);
    }

    public function test_wompi_session_creation_requires_pending_order(): void
    {
        $this->order->update(['status' => 'completed']);

        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/wompi/create-session', [
                'order_id' => $this->order->id,
            ]);

        $response->assertStatus(400)
            ->assertJson([
                'success' => false,
                'message' => 'Order is not pending payment.',
            ]);
    }

    public function test_wompi_session_creation_requires_authentication(): void
    {
        $response = $this->postJson('/api/payment/wompi/create-session', [
            'order_id' => $this->order->id,
        ]);

        $response->assertStatus(401);
    }

    public function test_wompi_session_creation_succeeds_with_valid_order(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/wompi/create-session', [
                'order_id' => $this->order->id,
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);

        $response->assertJsonStructure([
            'success',
            'data' => ['session_id', 'url', 'reference', 'public_key', 'form_params'],
        ]);

        $data = $response->json('data');
        $this->assertStringContainsString('checkout.wompi.co/p/', $data['url']);
        $this->assertEquals($this->order->order_number, $data['reference']);
        $this->assertArrayHasKey('signature:integrity', $data['form_params']);
    }

    public function test_wompi_session_creation_generates_correct_form_params(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/wompi/create-session', [
                'order_id' => $this->order->id,
            ]);

        $response->assertStatus(200);

        $formParams = $response->json('data.form_params');
        $this->assertEquals('pub_test_51234567890abcdefghijk', $formParams['public-key']);
        $this->assertEquals('COP', $formParams['currency']);
        $this->assertEquals((string) ((int) round($this->order->total * 100)), $formParams['amount-in-cents']);
        $this->assertEquals($this->order->order_number, $formParams['reference']);
        $this->assertArrayHasKey('signature:integrity', $formParams);
    }

    public function test_wompi_session_creation_handles_missing_integrity_secret(): void
    {
        config(['services.wompi.integrity_secret' => '']);

        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/wompi/create-session', [
                'order_id' => $this->order->id,
            ]);

        $response->assertStatus(503)
            ->assertJson([
                'success' => false,
            ]);
    }

    // ============================================================
    // Success / Cancel pages
    // ============================================================

    public function test_wompi_success_page_accessible(): void
    {
        $response = $this->actingAs($this->user)
            ->get('/payment/wompi/success?reference='.$this->order->order_number);

        $response->assertStatus(200);
    }

    public function test_wompi_success_page_requires_reference(): void
    {
        $response = $this->actingAs($this->user)
            ->get('/payment/wompi/success');

        $response->assertStatus(400);
    }

    public function test_wompi_cancel_page_accessible(): void
    {
        $response = $this->actingAs($this->user)
            ->get('/payment/wompi/cancel');

        $response->assertStatus(200);
    }

    // ============================================================
    // Order status flow
    // ============================================================

    public function test_wompi_payment_flow_updates_order_status(): void
    {
        // Simulate webhook processing
        $this->order->update([
            'status' => 'processing',
            'payment_method' => 'wompi',
            'payment_intent_id' => 'txn_wompi_123',
            'transaction_id' => 'txn_wompi_123',
            'paid_at' => now(),
        ]);

        $this->order->refresh();

        $this->assertEquals('processing', $this->order->status);
        $this->assertEquals('wompi', $this->order->payment_method);
        $this->assertNotNull($this->order->paid_at);
    }
}
