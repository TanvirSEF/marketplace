<?php

namespace Tests\Feature;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $this->actingAs($user = User::factory()->create());

        $this->get(route('dashboard'))->assertOk();
    }

    public function test_dashboard_displays_user_statistics()
    {
        $user = User::factory()->create();

        // Create some orders for the user
        $product = Product::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $user->id,
            'total' => 100.00,
            'currency' => 'USD',
            'status' => 'completed',
        ]);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'price' => 100.00,
            'quantity' => 1,
        ]);

        $this->actingAs($user);

        $response = $this->get(route('dashboard'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->has('stats', fn ($stats) => $stats
                ->where('total_orders', 1)
                ->where('total_spent', 100)
                ->where('currency', 'USD')
                ->etc()
            )
            ->has('recent_orders')
        );
    }

    public function test_dashboard_displays_recent_orders()
    {
        $user = User::factory()->create();

        // Create multiple orders
        $product = Product::factory()->create();
        for ($i = 0; $i < 3; $i++) {
            $order = Order::factory()->create([
                'user_id' => $user->id,
                'status' => 'completed',
            ]);
            OrderItem::factory()->create([
                'order_id' => $order->id,
                'product_id' => $product->id,
            ]);
        }

        $this->actingAs($user);

        $response = $this->get(route('dashboard'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->has('recent_orders', 3, fn ($order) => $order
                ->has('id')
                ->has('order_number')
                ->has('total')
                ->has('currency')
                ->has('status')
                ->has('created_at')
                ->has('items_count')
            )
        );
    }

    public function test_dashboard_shows_empty_state_when_no_orders()
    {
        $user = User::factory()->create();

        $this->actingAs($user);

        $response = $this->get(route('dashboard'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->has('stats', fn ($stats) => $stats
                ->where('total_orders', 0)
                ->where('total_spent', 0)
                ->where('downloads_available', 0)
                ->etc()
            )
            ->has('recent_orders', 0)
        );
    }
}
