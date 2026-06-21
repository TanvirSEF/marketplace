<?php

namespace Tests\Feature\Order;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CheckoutIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Product $product1;
    private Product $product2;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $this->product1 = Product::factory()->create([
            'title' => 'Test Product 1',
            'price' => 29.99,
            'status' => 'published',
        ]);

        $this->product2 = Product::factory()->create([
            'title' => 'Test Product 2',
            'price' => 49.99,
            'status' => 'published',
        ]);
    }

    public function test_complete_checkout_flow_creates_order_with_correct_totals(): void
    {
        $orderData = [
            'items' => [
                [
                    'product_id' => $this->product1->id,
                    'quantity' => 2,
                    'price' => $this->product1->price,
                ],
                [
                    'product_id' => $this->product2->id,
                    'quantity' => 1,
                    'price' => $this->product2->price,
                ],
            ],
            'billing' => [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'address' => '123 Main St',
                'city' => 'New York',
                'state' => 'NY',
                'postal_code' => '10001',
                'country' => 'United States',
            ],
            'terms_accepted' => true,
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', $orderData);

        $response->assertStatus(201)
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
            ])
            ->assertJson([
                'success' => true,
                'data' => [
                    'status' => 'pending',
                    'currency' => 'USD',
                ],
            ]);

        // Verify order was created
        $this->assertDatabaseHas('orders', [
            'user_id' => $this->user->id,
            'status' => 'pending',
            'billing_name' => 'John Doe',
            'billing_email' => 'john@example.com',
        ]);

        // Verify order items were created
        $order = Order::where('user_id', $this->user->id)->first();
        $this->assertCount(2, $order->items);

        // Verify totals calculation
        $expectedSubtotal = ($this->product1->price * 2) + $this->product2->price;
        $this->assertEquals($expectedSubtotal, floatval($order->subtotal));
    }

    public function test_checkout_validates_product_existence(): void
    {
        $orderData = [
            'items' => [
                [
                    'product_id' => 99999, // Non-existent product
                    'quantity' => 1,
                    'price' => 29.99,
                ],
            ],
            'billing' => [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'address' => '123 Main St',
                'city' => 'New York',
                'state' => 'NY',
                'postal_code' => '10001',
                'country' => 'United States',
            ],
            'terms_accepted' => true,
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', $orderData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items.0.product_id']);
    }

    public function test_checkout_requires_minimum_quantity(): void
    {
        $orderData = [
            'items' => [
                [
                    'product_id' => $this->product1->id,
                    'quantity' => 0, // Invalid quantity
                    'price' => $this->product1->price,
                ],
            ],
            'billing' => [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'address' => '123 Main St',
                'city' => 'New York',
                'state' => 'NY',
                'postal_code' => '10001',
                'country' => 'United States',
            ],
            'terms_accepted' => true,
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', $orderData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items.0.quantity']);
    }

    public function test_checkout_stores_product_snapshot_data(): void
    {
        $orderData = [
            'items' => [
                [
                    'product_id' => $this->product1->id,
                    'quantity' => 1,
                    'price' => $this->product1->price,
                ],
            ],
            'billing' => [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'address' => '123 Main St',
                'city' => 'New York',
                'state' => 'NY',
                'postal_code' => '10001',
                'country' => 'United States',
            ],
            'terms_accepted' => true,
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', $orderData);

        $response->assertStatus(201);

        // Verify product snapshot data is stored
        $orderItem = OrderItem::first();
        $this->assertEquals($this->product1->title, $orderItem->product_title);
        $this->assertEquals($this->product1->slug, $orderItem->product_slug);
        $this->assertEquals($this->product1->short_description, $orderItem->product_description);
        $this->assertEquals($this->product1->main_image_url, $orderItem->product_image_url);
    }

    public function test_checkout_generates_license_keys_for_items(): void
    {
        $orderData = [
            'items' => [
                [
                    'product_id' => $this->product1->id,
                    'quantity' => 1,
                    'price' => $this->product1->price,
                ],
            ],
            'billing' => [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'address' => '123 Main St',
                'city' => 'New York',
                'state' => 'NY',
                'postal_code' => '10001',
                'country' => 'United States',
            ],
            'terms_accepted' => true,
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', $orderData);

        $response->assertStatus(201);

        // Verify license key was generated
        $orderItem = OrderItem::first();
        $this->assertNotNull($orderItem->license_key);
        $this->assertMatchesRegularExpression('/^[A-F0-9]{8}-[A-F0-9]{8}-[A-F0-9]{8}-[A-F0-9]{8}$/', $orderItem->license_key);
    }

    public function test_checkout_transaction_rollback_on_failure(): void
    {
        // Force a database error by using invalid data
        $orderData = [
            'items' => [
                [
                    'product_id' => $this->product1->id,
                    'quantity' => 1,
                    'price' => 'invalid', // This should cause an error
                ],
            ],
            'billing' => [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'address' => '123 Main St',
                'city' => 'New York',
                'state' => 'NY',
                'postal_code' => '10001',
                'country' => 'United States',
            ],
            'terms_accepted' => true,
        ];

        $orderCountBefore = Order::count();
        $itemCountBefore = OrderItem::count();

        $response = $this->actingAs($this->user)
            ->postJson('/api/checkout', $orderData);

        // Verify no partial data was saved
        $this->assertEquals($orderCountBefore, Order::count());
        $this->assertEquals($itemCountBefore, OrderItem::count());
    }

    public function test_checkout_requires_authentication(): void
    {
        $orderData = [
            'items' => [
                [
                    'product_id' => $this->product1->id,
                    'quantity' => 1,
                    'price' => $this->product1->price,
                ],
            ],
            'billing' => [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'address' => '123 Main St',
                'city' => 'New York',
                'state' => 'NY',
                'postal_code' => '10001',
                'country' => 'United States',
            ],
            'terms_accepted' => true,
        ];

        $response = $this->postJson('/api/checkout', $orderData);

        $response->assertStatus(401);
    }

    public function test_checkout_allows_multiple_orders_from_same_user(): void
    {
        $orderData = [
            'items' => [
                [
                    'product_id' => $this->product1->id,
                    'quantity' => 1,
                    'price' => $this->product1->price,
                ],
            ],
            'billing' => [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'address' => '123 Main St',
                'city' => 'New York',
                'state' => 'NY',
                'postal_code' => '10001',
                'country' => 'United States',
            ],
            'terms_accepted' => true,
        ];

        // First request
        $response1 = $this->actingAs($this->user)
            ->postJson('/api/checkout', $orderData);

        $response1->assertStatus(201);

        // Second request should create another order (users can buy same product multiple times)
        $response2 = $this->actingAs($this->user)
            ->postJson('/api/checkout', $orderData);

        $response2->assertStatus(201);

        // Should have created 2 separate orders
        $orderCount = Order::where('user_id', $this->user->id)->count();
        $this->assertEquals(2, $orderCount);
    }
}
