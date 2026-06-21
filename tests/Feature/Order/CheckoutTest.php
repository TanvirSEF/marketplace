<?php

namespace Tests\Feature\Order;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Product $product;

    protected function setUp(): void
    {
        parent::setUp();

        // Create a test user
        $this->user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        // Create a test product
        $this->product = Product::factory()->create([
            'price' => 29.99,
            'status' => 'published',
        ]);
    }

    /**
     * Test that checkout API endpoint is accessible without CSRF token.
     * This verifies the fix for the419 error on /api/checkout.
     */
    public function test_checkout_endpoint_accessible_without_csrf_token(): void
    {
        // Make request without CSRF token but with authenticated user
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        // Should not return419 CSRF token mismatch error
        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Order created successfully.',
            ]);
    }

    public function test_guest_cannot_checkout(): void
    {
        $response = $this->postJson('/api/checkout', [
            'items' => [
                [
                    'product_id' => $this->product->id,
                    'quantity' => 1,
                    'price' => 29.99,
                ],
            ],
            'billing' => [
                'name' => 'Test User',
                'email' => 'test@example.com',
                'address' => '123 Test St',
                'city' => 'Test City',
                'state' => 'TS',
                'postal_code' => '12345',
                'country' => 'Test Country',
            ],
            'terms_accepted' => true,
        ]);

        $response->assertStatus(401);
    }

    public function test_authenticated_user_can_checkout(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Order created successfully.',
            ])
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'order_id',
                    'order_number',
                    'status',
                    'total',
                    'currency',
                    'created_at',
                ],
            ]);

        // Verify order was created in database
        $this->assertDatabaseHas('orders', [
            'user_id' => $this->user->id,
            'status' => 'pending',
            'billing_name' => 'Test User',
            'billing_email' => 'test@example.com',
        ]);

        // Verify order item was created
        $this->assertDatabaseHas('order_items', [
            'product_id' => $this->product->id,
            'quantity' => 1,
            'price' => 29.99,
        ]);
    }

    public function test_checkout_requires_items(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items']);
    }

    public function test_checkout_requires_billing_information(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors([
                'billing.name',
                'billing.email',
                'billing.address',
                'billing.city',
                'billing.state',
                'billing.postal_code',
                'billing.country',
            ]);
    }

    public function test_checkout_requires_terms_acceptance(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => false,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['terms_accepted']);
    }

    public function test_checkout_validates_product_exists(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => 99999, // Non-existent product
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items.0.product_id']);
    }

    public function test_checkout_generates_unique_order_number(): void
    {
        // Create first order
        $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        // Create second order
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User 2',
                    'email' => 'test2@example.com',
                    'address' => '456 Test Ave',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(201);

        // Verify both orders have unique order numbers
        $this->assertDatabaseCount('orders', 2);
        $orderNumbers = \App\Modules\Order\Models\Order::pluck('order_number')->toArray();
        $this->assertCount(2, array_unique($orderNumbers));
    }

    public function test_checkout_generates_license_keys(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(201);

        // Verify license key was generated
        $this->assertDatabaseHas('order_items', [
            'product_id' => $this->product->id,
        ]);

        $orderItem = \App\Modules\Order\Models\OrderItem::where('product_id', $this->product->id)->first();
        $this->assertNotNull($orderItem->license_key);
        $this->assertMatchesRegularExpression('/^[A-F0-9]{8}-[A-F0-9]{8}-[A-F0-9]{8}-[A-F0-9]{8}$/', $orderItem->license_key);
    }

    public function test_checkout_calculates_totals_correctly(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 2,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(201);

        // Verify totals (2 * 29.99 = 59.98 subtotal, + 10% tax, with proper rounding)
        $order = Order::where('user_id', $this->user->id)->first();
        $this->assertEquals(59.98, (float) $order->subtotal);
        // Tax is rounded to 2 decimals: 59.98 * 0.1 = 5.998 rounds to 6.00
        $this->assertEquals(6.00, (float) $order->tax);
        $this->assertEquals(65.98, (float) $order->total);
    }

    /**
     * Test checkout with multiple products calculates correct totals.
     */
    public function test_checkout_with_multiple_products_calculates_correct_totals(): void
    {
        $product2 = Product::factory()->create([
            'price' => 49.99,
            'status' => 'published',
        ]);

        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 2,
                        'price' => 29.99,
                    ],
                    [
                        'product_id' => $product2->id,
                        'quantity' => 1,
                        'price' => 49.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(201);

        $order = Order::where('user_id', $this->user->id)->first();
        
        // Subtotal: (2 * 29.99) + (1 * 49.99) = 59.98 + 49.99 = 109.97
        $this->assertEquals(109.97, (float) $order->subtotal);
        
        // Tax: 109.97 * 0.1 = 11.00 (rounded)
        $this->assertEquals(11.00, (float) $order->tax);
        
        // Total: 109.97 + 11.00 = 120.97
        $this->assertEquals(120.97, (float) $order->total);
        
        // Verify2 order items were created
        $this->assertCount(2, $order->items);
    }

    /**
     * Test that checkout validates price is not negative.
     */
    public function test_checkout_validates_price_is_not_negative(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => -10.00,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items.0.price']);
    }

    /**
     * Test that checkout validates quantity does not exceed maximum.
     */
    public function test_checkout_validates_quantity_does_not_exceed_maximum(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 101, // Exceeds max of 100
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items.0.quantity']);
    }

    /**
     * Test that order number follows expected format.
     */
    public function test_order_number_follows_expected_format(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'test@example.com',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(201);

        $order = Order::where('user_id', $this->user->id)->first();
        
        // Order number should follow format: ORD-YYYY-XXXX (e.g., ORD-2026-0001)
        $this->assertMatchesRegularExpression('/^ORD-\d{4}-\d{4}$/', $order->order_number);
    }

    /**
     * Test that billing email must be valid email format.
     */
    public function test_billing_email_must_be_valid_format(): void
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', [
                'items' => [
                    [
                        'product_id' => $this->product->id,
                        'quantity' => 1,
                        'price' => 29.99,
                    ],
                ],
                'billing' => [
                    'name' => 'Test User',
                    'email' => 'invalid-email',
                    'address' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'TS',
                    'postal_code' => '12345',
                    'country' => 'Test Country',
                ],
                'terms_accepted' => true,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['billing.email']);
    }
}
