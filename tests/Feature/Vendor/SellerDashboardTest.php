<?php

namespace Tests\Feature\Vendor;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SellerDashboardTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function dashboard_displays_accurate_product_count(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        
        Product::factory()->count(5)->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->actingAs($seller)->get('/seller/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.products_count', 5)
        );
    }

    /** @test */
    public function dashboard_calculates_total_orders_correctly(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        
        $product = Product::factory()->create(['seller_id' => $seller->id]);
        
        // Create 3 completed orders with items from this seller
        for ($i = 0; $i < 3; $i++) {
            $order = Order::factory()->create(['status' => 'completed']);
            OrderItem::factory()->create([
                'order_id' => $order->id,
                'product_id' => $product->id,
                'seller_id' => $seller->id,
                'quantity' => 1,
            ]);
        }

        // Act
        $response = $this->actingAs($seller)->get('/seller/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.total_orders', 3)
        );
    }

    /** @test */
    public function dashboard_calculates_total_revenue_correctly(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        
        $product = Product::factory()->create(['seller_id' => $seller->id]);
        
        $order = Order::factory()->create(['status' => 'completed']);
        
        // Create order items with specific pricing
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'quantity' => 2,
            'price' => 50.00,
            'subtotal' => 100.00,
        ]);

        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'quantity' => 1,
            'price' => 75.50,
            'subtotal' => 75.50,
        ]);

        // Act
        $response = $this->actingAs($seller)->get('/seller/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.gross_revenue', 175.50)
        );
    }

    /** @test */
    public function dashboard_calculates_recent_sales_last_30_days(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        
        $product = Product::factory()->create(['seller_id' => $seller->id]);
        
        // Create recent orders (within 30 days)
        $recentOrder = Order::factory()->create([
            'status' => 'completed',
            'created_at' => now()->subDays(15),
        ]);
        OrderItem::factory()->create([
            'order_id' => $recentOrder->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
        ]);

        // Create old orders (more than 30 days ago)
        $oldOrder = Order::factory()->create([
            'status' => 'completed',
            'created_at' => now()->subDays(45),
        ]);
        OrderItem::factory()->create([
            'order_id' => $oldOrder->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
        ]);

        // Act
        $response = $this->actingAs($seller)->get('/seller/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.recent_sales_30d', 1)
        );
    }

    /** @test */
    public function dashboard_only_counts_completed_orders(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        
        $product = Product::factory()->create(['seller_id' => $seller->id]);
        
        // Create completed order
        $completedOrder = Order::factory()->create(['status' => 'completed']);
        OrderItem::factory()->create([
            'order_id' => $completedOrder->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
        ]);

        // Create pending order (should not be counted)
        $pendingOrder = Order::factory()->create(['status' => 'pending']);
        OrderItem::factory()->create([
            'order_id' => $pendingOrder->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
        ]);

        // Act
        $response = $this->actingAs($seller)->get('/seller/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.total_orders', 1)
        );
    }

    /** @test */
    public function dashboard_shows_correct_profile_status(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->actingAs($seller)->get('/seller/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.profile_status', 'approved')
            ->where('profile.status', 'approved')
        );
    }

    /** @test */
    public function dashboard_includes_member_since_date(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create([
            'user_id' => $seller->id,
            'created_at' => now()->subMonths(6),
        ]);

        // Act
        $response = $this->actingAs($seller)->get('/seller/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('metrics.member_since')
        );
    }

    /** @test */
    public function dashboard_metrics_exclude_other_sellers_data(): void
    {
        // Arrange
        $seller1 = User::factory()->create();
        $seller2 = User::factory()->create();
        
        SellerProfile::factory()->approved()->create(['user_id' => $seller1->id]);
        SellerProfile::factory()->approved()->create(['user_id' => $seller2->id]);
        
        // Create products for seller2
        Product::factory()->count(10)->create(['seller_id' => $seller2->id]);
        
        // Create order for seller2
        $product2 = Product::factory()->create(['seller_id' => $seller2->id]);
        $order2 = Order::factory()->create(['status' => 'completed']);
        OrderItem::factory()->create([
            'order_id' => $order2->id,
            'product_id' => $product2->id,
            'seller_id' => $seller2->id,
            'subtotal' => 500.00,
        ]);

        // Act - Check seller1's dashboard
        $response = $this->actingAs($seller1)->get('/seller/dashboard');

        // Assert - seller1 should see only their own data (zeros)
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.products_count', 0)
            ->where('metrics.total_orders', 0)
            ->where('metrics.gross_revenue', 0)
        );
    }

    /** @test */
    public function dashboard_calculates_total_sales_quantity(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        
        $product = Product::factory()->create(['seller_id' => $seller->id]);
        
        $order = Order::factory()->create(['status' => 'completed']);
        
        // Create order items with different quantities
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'quantity' => 3,
        ]);

        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'quantity' => 5,
        ]);

        // Act
        $response = $this->actingAs($seller)->get('/seller/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.total_sales', 8)
        );
    }
}
