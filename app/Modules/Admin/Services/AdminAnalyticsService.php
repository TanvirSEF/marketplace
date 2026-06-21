<?php

namespace App\Modules\Admin\Services;

use App\Modules\Admin\Contracts\AdminAnalyticsServiceInterface;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Support\Facades\DB;

class AdminAnalyticsService implements AdminAnalyticsServiceInterface
{
    public function getOverviewMetrics(): array
    {
        $totalUsers = User::count();
        $totalProducts = Product::count();
        $totalOrders = Order::where('status', 'completed')->count();
        $totalRevenue = Order::where('status', 'completed')->sum('total');
        $pendingSellers = SellerProfile::where('status', 'pending')->count();
        $pendingProducts = Product::where('status', 'pending_approval')->count();
        $recentSales = Order::where('status', 'completed')
            ->where('created_at', '>=', now()->subDays(30))
            ->count();

        return [
            'total_users' => $totalUsers,
            'total_products' => $totalProducts,
            'total_orders' => $totalOrders,
            'total_revenue' => round($totalRevenue, 2),
            'pending_sellers' => $pendingSellers,
            'pending_products' => $pendingProducts,
            'recent_sales' => $recentSales,
        ];
    }

    public function getSalesMetrics(?string $startDate = null, ?string $endDate = null): array
    {
        $startDate = $startDate ?? now()->subDays(30)->format('Y-m-d');
        $endDate = $endDate ?? now()->format('Y-m-d');

        $totalSales = OrderItem::join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.status', 'completed')
            ->whereBetween('orders.created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->sum('order_items.quantity');

        $totalOrders = Order::where('status', 'completed')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->count();

        $totalRevenue = Order::where('status', 'completed')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->sum('total');

        $averageOrderValue = $totalOrders > 0 ? $totalRevenue / $totalOrders : 0;

        // Sales by day
        $salesByDay = Order::where('status', 'completed')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as orders'),
                DB::raw('SUM(total) as revenue')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($row) => [
                'date' => $row->date,
                'orders' => (int) $row->orders,
                'revenue' => round((float) $row->revenue, 2),
            ])
            ->toArray();

        return [
            'total_sales' => (int) $totalSales,
            'total_orders' => $totalOrders,
            'average_order_value' => round($averageOrderValue, 2),
            'sales_by_day' => $salesByDay,
        ];
    }

    public function getRevenueMetrics(?string $startDate = null, ?string $endDate = null): array
    {
        $startDate = $startDate ?? now()->subDays(30)->format('Y-m-d');
        $endDate = $endDate ?? now()->format('Y-m-d');

        $totalRevenue = Order::where('status', 'completed')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->sum('total');

        // Platform fees (if commission fields exist)
        $platformFees = OrderItem::join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.status', 'completed')
            ->whereBetween('orders.created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->sum('order_items.platform_fee') ?? 0;

        $sellerPayouts = $totalRevenue - $platformFees;

        // Revenue by day
        $revenueByDay = Order::where('status', 'completed')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('SUM(total) as revenue'),
                DB::raw('SUM(subtotal) as subtotal'),
                DB::raw('SUM(tax) as tax')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($row) => [
                'date' => $row->date,
                'revenue' => round((float) $row->revenue, 2),
                'subtotal' => round((float) $row->subtotal, 2),
                'tax' => round((float) $row->tax, 2),
            ])
            ->toArray();

        return [
            'total_revenue' => round($totalRevenue, 2),
            'platform_fees' => round($platformFees, 2),
            'seller_payouts' => round($sellerPayouts, 2),
            'revenue_by_day' => $revenueByDay,
        ];
    }

    public function getTopProducts(int $limit = 10): array
    {
        return OrderItem::join('orders', 'order_items.order_id', '=', 'orders.id')
            ->join('products', 'order_items.product_id', '=', 'products.id')
            ->join('users', 'products.seller_id', '=', 'users.id')
            ->where('orders.status', 'completed')
            ->select(
                'products.id',
                'products.title',
                'users.name as seller_name',
                DB::raw('SUM(order_items.quantity) as total_sales'),
                DB::raw('SUM(order_items.subtotal) as total_revenue')
            )
            ->groupBy('products.id', 'products.title', 'users.name')
            ->orderByDesc('total_sales')
            ->limit($limit)
            ->get()
            ->map(fn ($row) => [
                'id' => $row->id,
                'title' => $row->title,
                'seller_name' => $row->seller_name,
                'total_sales' => (int) $row->total_sales,
                'total_revenue' => round((float) $row->total_revenue, 2),
            ])
            ->toArray();
    }

    public function getTopSellers(int $limit = 10): array
    {
        return OrderItem::join('orders', 'order_items.order_id', '=', 'orders.id')
            ->join('users', 'order_items.seller_id', '=', 'users.id')
            ->where('orders.status', 'completed')
            ->select(
                'users.id',
                'users.name',
                DB::raw('SUM(order_items.quantity) as total_sales'),
                DB::raw('SUM(order_items.subtotal) as total_revenue'),
                DB::raw('(SELECT COUNT(*) FROM products WHERE products.seller_id = users.id) as product_count')
            )
            ->groupBy('users.id', 'users.name')
            ->orderByDesc('total_revenue')
            ->limit($limit)
            ->get()
            ->map(fn ($row) => [
                'id' => $row->id,
                'name' => $row->name,
                'total_sales' => (int) $row->total_sales,
                'total_revenue' => round((float) $row->total_revenue, 2),
                'product_count' => (int) $row->product_count,
            ])
            ->toArray();
    }

    public function getSalesByCategory(?string $startDate = null, ?string $endDate = null): array
    {
        $startDate = $startDate ?? now()->subDays(30)->format('Y-m-d');
        $endDate = $endDate ?? now()->format('Y-m-d');

        return OrderItem::join('orders', 'order_items.order_id', '=', 'orders.id')
            ->join('products', 'order_items.product_id', '=', 'products.id')
            ->leftJoin('categories', 'products.category_id', '=', 'categories.id')
            ->where('orders.status', 'completed')
            ->whereBetween('orders.created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->selectRaw("COALESCE(categories.name, 'Uncategorized') as category, SUM(order_items.quantity) as total_sales, SUM(order_items.subtotal) as total_revenue, COUNT(DISTINCT orders.id) as total_orders")
            ->groupByRaw('category')
            ->orderByRaw('total_revenue DESC')
            ->get()
            ->map(fn ($row) => [
                'category' => $row->category,
                'total_sales' => (int) $row->total_sales,
                'total_revenue' => round((float) $row->total_revenue, 2),
                'total_orders' => (int) $row->total_orders,
            ])
            ->toArray();
    }
}
