<?php

namespace Tests\Feature\Api;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

/**
 * Integration tests for the Purchase Verification API workflow.
 * These tests verify the complete end-to-end functionality.
 */
class PurchaseVerificationIntegrationTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function complete_purchase_verification_workflow()
    {
        // 1. Create a seller with approved store
        $seller = User::factory()->create();
        $seller->seller()->create([
            'display_name' => 'Test Software Store',
            'status' => 'approved',
        ]);

        // 2. Create a product owned by the seller
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'title' => 'Premium WordPress Theme',
            'slug' => 'premium-wordpress-theme',
            'price' => 49.99,
        ]);

        // 3. Create a buyer
        $buyer = User::factory()->create([
            'name' => 'John Buyer',
            'email' => 'john@example.com',
        ]);

        // 4. Create a completed order
        $order = Order::factory()->create([
            'user_id' => $buyer->id,
            'status' => 'completed',
            'total' => 49.99,
        ]);

        // 5. Create an order item with purchase code
        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'product_title' => $product->title,
            'product_slug' => $product->slug,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'license_type' => 'regular',
            'price' => 49.99,
            'currency' => 'USD',
            'support_until' => now()->addMonths(6),
        ]);

        // 6. Seller generates API token
        $token = $seller->createToken('verification-token', ['verify-purchase'])->plainTextToken;

        // 7. Verify the purchase
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        // 8. Assert successful verification
        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'purchase_code' => 'A1B2-C3D4-E5F6-7890',
                    'license_type' => 'regular',
                    'item' => [
                        'id' => $product->id,
                    ],
                    'buyer' => [
                        'id' => $buyer->id,
                    ],
                    'price' => [
                        'amount' => 49.99,
                        'currency' => 'USD',
                    ],
                    'support_active' => true,
                ],
            ]);
    }

    #[Test]
    public function purchase_verification_fails_after_refund()
    {
        $seller = User::factory()->create();
        $seller->seller()->create([
            'display_name' => 'Test Store',
            'status' => 'approved',
        ]);

        $product = Product::factory()->create(['seller_id' => $seller->id]);
        $buyer = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $buyer->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'purchase_code' => 'C1D2-E3F4-A5B6-7890',
            'refunded_at' => null,
        ]);

        $token = $seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        // First verification should succeed
        $response1 = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=C1D2-E3F4-A5B6-7890');

        $response1->assertStatus(200);

        // Process refund
        $orderItem->update(['refunded_at' => now()]);

        // Second verification should fail with 410
        $response2 = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=C1D2-E3F4-A5B6-7890');

        $response2->assertStatus(410)
            ->assertJson([
                'success' => false,
                'error' => 'This purchase has been refunded',
            ]);
    }

    /**
     * Note: The "multiple sellers cannot verify same purchase" scenario is
     * already covered by verification_fails_for_other_seller_product in
     * PurchaseVerificationTest.php
     */

    #[Test]
    public function buyer_can_access_their_purchase_codes_via_api()
    {
        $seller = User::factory()->create();
        $seller->seller()->create(['display_name' => 'Test Store', 'status' => 'approved']);

        $product1 = Product::factory()->create([
            'seller_id' => $seller->id,
            'title' => 'Product One',
        ]);
        $product2 = Product::factory()->create([
            'seller_id' => $seller->id,
            'title' => 'Product Two',
        ]);

        $buyer = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $buyer->id,
            'status' => 'completed',
        ]);

        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product1->id,
            'seller_id' => $seller->id,
            'product_title' => 'Product One',
            'purchase_code' => 'BUYER-CODE-0001-AAAA',
            'license_type' => 'regular',
        ]);

        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product2->id,
            'seller_id' => $seller->id,
            'product_title' => 'Product Two',
            'purchase_code' => 'BUYER-CODE-0002-BBBB',
            'license_type' => 'extended',
        ]);

        $token = $buyer->createToken('buyer-token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/buyer/purchase-codes');

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data')
            ->assertJsonStructure([
                'success',
                'data' => [
                    '*' => [
                        'id',
                        'purchase_code',
                        'license_type',
                        'product_name',
                        'product_slug',
                        'seller_name',
                        'purchased_at',
                        'support_until',
                        'support_active',
                    ],
                ],
            ]);
    }

    #[Test]
    public function seller_can_view_their_sales_via_api()
    {
        $seller = User::factory()->create();
        $seller->seller()->create(['display_name' => 'Test Store', 'status' => 'approved']);

        $product = Product::factory()->create(['seller_id' => $seller->id]);

        // Create multiple sales
        for ($i = 0; $i < 5; $i++) {
            $buyer = User::factory()->create();
            $order = Order::factory()->create([
                'user_id' => $buyer->id,
                'status' => 'completed',
            ]);

            OrderItem::factory()->create([
                'order_id' => $order->id,
                'product_id' => $product->id,
                'seller_id' => $seller->id,
                'purchase_code' => sprintf('SALE-CODE-%04d', $i),
            ]);
        }

        $token = $seller->createToken('seller-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/seller/sales');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'purchase_code',
                        'license_type',
                        'product_name',
                        'buyer_name',
                        'price',
                        'currency',
                        'purchased_at',
                        'support_until',
                        'refunded_at',
                    ],
                ],
                'meta' => [
                    'current_page',
                    'last_page',
                    'per_page',
                    'total',
                ],
            ])
            ->assertJsonPath('meta.total', 5);
    }

    #[Test]
    public function extended_license_verification_works_correctly()
    {
        $seller = User::factory()->create();
        $seller->seller()->create(['display_name' => 'Test Store', 'status' => 'approved']);

        $product = Product::factory()->create(['seller_id' => $seller->id]);
        $buyer = User::factory()->create();
        $order = Order::factory()->create(['user_id' => $buyer->id, 'status' => 'completed']);

        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'license_type' => 'extended',
            'price' => 199.99, // Extended license is typically more expensive
        ]);

        $token = $seller->createToken('token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'license_type' => 'extended',
                    'price' => [
                        'amount' => 199.99,
                    ],
                ],
            ]);
    }

    #[Test]
    public function support_status_transitions_correctly()
    {
        $seller = User::factory()->create();
        $seller->seller()->create(['display_name' => 'Test Store', 'status' => 'approved']);

        $product = Product::factory()->create(['seller_id' => $seller->id]);
        $buyer = User::factory()->create();
        $order = Order::factory()->create(['user_id' => $buyer->id, 'status' => 'completed']);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'purchase_code' => 'B1C2-D3E4-F5A6-7890',
            'support_until' => now()->addMonths(6),
        ]);

        $token = $seller->createToken('token', ['verify-purchase'])->plainTextToken;

        // Support should be active
        $response1 = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=B1C2-D3E4-F5A6-7890');

        $response1->assertStatus(200)->assertJsonPath('data.support_active', true);

        // Expire support
        $orderItem->update(['support_until' => now()->subDay()]);

        // Support should be inactive
        $response2 = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=B1C2-D3E4-F5A6-7890');

        $response2->assertStatus(200)->assertJsonPath('data.support_active', false);
    }

    #[Test]
    public function unapproved_seller_cannot_verify_purchases()
    {
        $seller = User::factory()->create();
        $seller->seller()->create([
            'display_name' => 'Unapproved Store',
            'status' => 'pending', // Not approved
        ]);

        $product = Product::factory()->create(['seller_id' => $seller->id]);
        $buyer = User::factory()->create();
        $order = Order::factory()->create(['user_id' => $buyer->id, 'status' => 'completed']);

        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'purchase_code' => 'UNAPPROVED-SELLER-001',
        ]);

        $token = $seller->createToken('token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=UNAPPROVED-SELLER-001');

        $response->assertStatus(403);
    }
}
