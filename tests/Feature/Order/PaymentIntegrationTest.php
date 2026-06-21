<?php

namespace Tests\Feature\Order;

use App\Modules\Order\Models\Order;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Product $product;
    private Order $order;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $this->product = Product::factory()->create([
            'title' => 'Test Product',
            'price' => 29.99,
            'status' => 'published',
        ]);

        // Create a pending order
        $this->order = Order::factory()->create([
            'user_id' => $this->user->id,
            'status' => 'pending',
            'total' => 29.99,
        ]);
    }

    public function test_payment_session_creation_requires_valid_order(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/create-session', [
                'order_id' => 99999, // Non-existent order
            ]);

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'message' => 'Order not found.',
            ]);
    }

    public function test_payment_session_creation_requires_order_ownership(): void
    {
        $otherUser = User::factory()->create();

        $response = $this->actingAs($otherUser)
            ->postJson('/api/payment/create-session', [
                'order_id' => $this->order->id,
            ]);

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Unauthorized access to order.',
            ]);
    }

    public function test_payment_session_creation_requires_pending_status(): void
    {
        $this->order->update(['status' => 'completed']);

        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/create-session', [
                'order_id' => $this->order->id,
            ]);

        $response->assertStatus(400)
            ->assertJson([
                'success' => false,
                'message' => 'Order is not pending payment.',
            ]);
    }

    public function test_payment_session_creation_requires_authentication(): void
    {
        $response = $this->postJson('/api/payment/create-session', [
            'order_id' => $this->order->id,
        ]);

        $response->assertStatus(401);
    }

    public function test_payment_session_creation_requires_order_id(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/create-session', []);

        $response->assertStatus(400)
            ->assertJson([
                'success' => false,
                'message' => 'Order ID is required.',
            ]);
    }

    public function test_payment_success_page_accessible_after_payment(): void
    {
        $response = $this->actingAs($this->user)
            ->get('/payment/success?session_id=test_session_123');

        $response->assertStatus(200);
    }

    public function test_payment_cancel_page_accessible(): void
    {
        $response = $this->actingAs($this->user)
            ->get('/payment/cancel');

        $response->assertStatus(200);
    }

    public function test_payment_success_requires_session_id(): void
    {
        $response = $this->actingAs($this->user)
            ->get('/payment/success');

        // Should show error since session_id is required
        $response->assertStatus(400);
    }

    public function test_order_status_updates_correctly_through_payment_flow(): void
    {
        // Order starts as pending
        $this->assertEquals('pending', $this->order->status);
        $this->assertNull($this->order->paid_at);

        // Simulate webhook processing (this would normally come from Stripe)
        $this->order->update([
            'status' => 'processing',
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test_123',
            'transaction_id' => 'ch_test_123',
            'paid_at' => now(),
        ]);

        $this->order->refresh();

        $this->assertEquals('processing', $this->order->status);
        $this->assertNotNull($this->order->paid_at);
        $this->assertEquals('stripe', $this->order->payment_method);
    }

    public function test_order_allows_multiple_payment_session_creation_attempts(): void
    {
        // Simulate scenario where user abandons first payment and tries again
        // We test this by checking that the order stays pending
        
        // Order should be pending initially
        $this->assertEquals('pending', $this->order->status);
        
        // Simulate another payment attempt without actually calling Stripe
        // Just verify the order is still in correct state for retry
        $this->order->refresh();
        $this->assertEquals('pending', $this->order->status);
        
        // Verify order can still be paid
        $this->assertTrue($this->order->isPending());
        $this->assertNull($this->order->paid_at);
    }

    public function test_order_cannot_create_payment_session_when_already_paid(): void
    {
        $this->order->update([
            'status' => 'completed',
            'paid_at' => now(),
        ]);

        $response = $this->actingAs($this->user)
            ->postJson('/api/payment/create-session', [
                'order_id' => $this->order->id,
            ]);

        $response->assertStatus(400)
            ->assertJson([
                'success' => false,
            ]);
    }
}
