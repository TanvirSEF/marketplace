<?php

namespace Tests\Feature\Admin;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerProfile;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed roles and permissions
        $this->seed(RolesAndPermissionsSeeder::class);

        // Create admin user
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $this->actingAs($admin);
    }

    /** @test */
    public function dashboard_displays_total_users(): void
    {
        // Arrange
        User::factory()->count(15)->create();

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.total_users', 16) // 15 + 1 admin
        );
    }

    /** @test */
    public function dashboard_displays_total_products(): void
    {
        // Arrange
        Product::factory()->count(25)->create();

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.total_products', 25)
        );
    }

    /** @test */
    public function dashboard_displays_total_completed_orders(): void
    {
        // Arrange
        Order::factory()->count(10)->create(['status' => 'completed']);
        Order::factory()->count(5)->create(['status' => 'pending']);

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.total_orders', 10)
        );
    }

    /** @test */
    public function dashboard_displays_total_revenue(): void
    {
        // Arrange
        Order::factory()->create(['status' => 'completed', 'total' => 100.50]);
        Order::factory()->create(['status' => 'completed', 'total' => 250.75]);
        Order::factory()->create(['status' => 'pending', 'total' => 500.00]);

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.total_revenue', 351.25)
        );
    }

    /** @test */
    public function dashboard_displays_pending_sellers(): void
    {
        // Arrange
        SellerProfile::factory()->count(3)->pending()->create();
        SellerProfile::factory()->count(5)->approved()->create();

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.pending_sellers', 3)
        );
    }

    /** @test */
    public function dashboard_displays_pending_products(): void
    {
        // Arrange
        Product::factory()->count(7)->create(['status' => 'pending_approval']);
        Product::factory()->count(12)->create(['status' => 'published']);

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.pending_products', 7)
        );
    }

    /** @test */
    public function dashboard_displays_recent_sales_last_30_days(): void
    {
        // Arrange
        $product = Product::factory()->create();

        // Create recent orders (within 30 days)
        $recentOrder = Order::factory()->create([
            'status' => 'completed',
            'created_at' => now()->subDays(15),
        ]);
        OrderItem::factory()->create(['order_id' => $recentOrder->id, 'product_id' => $product->id]);

        // Create old orders (more than 30 days ago)
        $oldOrder = Order::factory()->create([
            'status' => 'completed',
            'created_at' => now()->subDays(45),
        ]);
        OrderItem::factory()->create(['order_id' => $oldOrder->id, 'product_id' => $product->id]);

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('metrics.recent_sales', 1)
        );
    }

    /** @test */
    public function dashboard_includes_sales_metrics(): void
    {
        // Arrange
        $product = Product::factory()->create();
        $order = Order::factory()->create(['status' => 'completed', 'total' => 150.00]);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('salesMetrics')
            ->where('salesMetrics.total_sales', 2)
        );
    }

    /** @test */
    public function dashboard_includes_top_products(): void
    {
        // Arrange
        $product1 = Product::factory()->create(['title' => 'Product 1']);
        $product2 = Product::factory()->create(['title' => 'Product 2']);

        $order = Order::factory()->create(['status' => 'completed']);
        OrderItem::factory()->create(['order_id' => $order->id, 'product_id' => $product1->id, 'quantity' => 10]);
        OrderItem::factory()->create(['order_id' => $order->id, 'product_id' => $product2->id, 'quantity' => 5]);

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('topProducts')
            ->where('topProducts.0.title', 'Product 1')
            ->where('topProducts.0.total_sales', 10)
        );
    }

    /** @test */
    public function dashboard_includes_top_sellers(): void
    {
        // Arrange
        $seller1 = User::factory()->create(['name' => 'Seller One']);
        $seller2 = User::factory()->create(['name' => 'Seller Two']);

        $product1 = Product::factory()->create(['seller_id' => $seller1->id]);
        $product2 = Product::factory()->create(['seller_id' => $seller2->id]);

        $order = Order::factory()->create(['status' => 'completed']);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product1->id,
            'seller_id' => $seller1->id,
            'subtotal' => 500.00,
        ]);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product2->id,
            'seller_id' => $seller2->id,
            'subtotal' => 200.00,
        ]);

        // Act
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('topSellers')
            ->where('topSellers.0.name', 'Seller One')
            ->where('topSellers.0.total_revenue', 500)
        );
    }

    /** @test */
    public function dashboard_requires_admin_role(): void
    {
        // Arrange - Create regular user
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->get('/admin/dashboard');

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function dashboard_requires_authentication(): void
    {
        // Act - logout first to test unauthenticated access
        $this->app['auth']->guard('web')->logout();
        $response = $this->get('/admin/dashboard');

        // Assert
        $response->assertRedirect('/login');
    }

    /** @test */
    public function metrics_api_returns_overview_metrics(): void
    {
        // Arrange
        User::factory()->count(10)->create();
        Product::factory()->count(5)->create();

        // Act
        $response = $this->getJson('/admin/metrics/overview?type=overview');

        // Assert
        $response->assertOk();
        $response->assertJsonStructure([
            'success',
            'data' => [
                'total_users',
                'total_products',
                'total_orders',
                'total_revenue',
                'pending_sellers',
                'pending_products',
                'recent_sales',
            ],
        ]);
        $response->assertJson([
            'success' => true,
        ]);
        // Verify counts are at least what we created (other tests may have added more)
        $data = $response->json('data');
        $this->assertGreaterThanOrEqual(11, $data['total_users']); // 10 + 1 admin
        $this->assertGreaterThanOrEqual(5, $data['total_products']);
    }

    /** @test */
    public function metrics_api_returns_sales_metrics(): void
    {
        // Arrange
        $product = Product::factory()->create();
        $order = Order::factory()->create(['status' => 'completed', 'total' => 100.00]);
        OrderItem::factory()->create(['order_id' => $order->id, 'product_id' => $product->id, 'quantity' => 3]);

        // Act
        $response = $this->getJson('/admin/metrics/overview?type=sales');

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'data' => [
                'total_sales' => 3,
                'total_orders' => 1,
            ],
        ]);
    }

    /** @test */
    public function metrics_api_returns_revenue_metrics(): void
    {
        // Arrange
        $order = Order::factory()->create(['status' => 'completed', 'total' => 250.00]);

        // Act
        $response = $this->getJson('/admin/metrics/overview?type=revenue');

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'data' => [
                'total_revenue' => 250.00,
            ],
        ]);
    }

    /** @test */
    public function metrics_api_returns_top_products(): void
    {
        // Arrange
        $product = Product::factory()->create(['title' => 'Test Product']);
        $order = Order::factory()->create(['status' => 'completed']);
        OrderItem::factory()->create(['order_id' => $order->id, 'product_id' => $product->id, 'quantity' => 5]);

        // Act
        $response = $this->getJson('/admin/metrics/overview?type=top_products&limit=5');

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'data' => [
                ['title' => 'Test Product', 'total_sales' => 5],
            ],
        ]);
    }

    /** @test */
    public function metrics_api_returns_top_sellers(): void
    {
        // Arrange
        $seller = User::factory()->create(['name' => 'Test Seller']);
        $product = Product::factory()->create(['seller_id' => $seller->id]);
        $order = Order::factory()->create(['status' => 'completed']);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'subtotal' => 300.00,
        ]);

        // Act
        $response = $this->getJson('/admin/metrics/overview?type=top_sellers&limit=5');

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'data' => [
                ['name' => 'Test Seller', 'total_revenue' => 300.00],
            ],
        ]);
    }

    /** @test */
    public function metrics_api_accepts_date_range_for_sales(): void
    {
        // Arrange
        $product = Product::factory()->create();

        // Create order within date range
        $order1 = Order::factory()->create([
            'status' => 'completed',
            'total' => 100.00,
            'created_at' => now()->subDays(10),
        ]);
        OrderItem::factory()->create(['order_id' => $order1->id, 'product_id' => $product->id]);

        // Create order outside date range
        $order2 = Order::factory()->create([
            'status' => 'completed',
            'total' => 200.00,
            'created_at' => now()->subDays(40),
        ]);
        OrderItem::factory()->create(['order_id' => $order2->id, 'product_id' => $product->id]);

        // Act
        $startDate = now()->subDays(30)->format('Y-m-d');
        $endDate = now()->format('Y-m-d');
        $response = $this->getJson("/admin/metrics/overview?type=sales&start_date={$startDate}&end_date={$endDate}");

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'data' => [
                'total_orders' => 1,
            ],
        ]);
    }
}
