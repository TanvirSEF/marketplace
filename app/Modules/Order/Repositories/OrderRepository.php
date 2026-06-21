<?php

namespace App\Modules\Order\Repositories;

use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Order\Models\Order;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class OrderRepository implements OrderRepositoryInterface
{
    /**
     * Find an order by ID.
     */
    public function find(int $id): ?Order
    {
        return Order::with(['user', 'items.product', 'items.seller'])->find($id);
    }

    /**
     * Find an order by order number.
     */
    public function findByOrderNumber(string $orderNumber): ?Order
    {
        return Order::with(['user', 'items.product', 'items.seller'])
            ->where('order_number', $orderNumber)
            ->first();
    }

    /**
     * Find an order by payment intent ID.
     */
    public function findByPaymentIntent(string $paymentIntentId): ?Order
    {
        return Order::with(['user', 'items.product', 'items.seller'])
            ->where('payment_intent_id', $paymentIntentId)
            ->first();
    }

    /**
     * Get orders for a specific user.
     */
    public function getUserOrders(int $userId, int $perPage = 15): LengthAwarePaginator
    {
        return Order::with(['items.product'])
            ->where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    /**
     * Get orders containing products from a specific seller.
     */
    public function getSellerOrders(int $sellerId, int $perPage = 15): LengthAwarePaginator
    {
        return Order::with(['user', 'items.product'])
            ->whereHas('items.product', function ($query) use ($sellerId) {
                $query->where('seller_id', $sellerId);
            })
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    /**
     * Get orders by status.
     */
    public function getByStatus(string $status, int $perPage = 15): LengthAwarePaginator
    {
        return Order::with(['user', 'items'])
            ->status($status)
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    /**
     * Get recent orders.
     */
    public function getRecent(int $limit = 10): Collection
    {
        return Order::with(['user', 'items'])
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    /**
     * Create a new order.
     */
    public function create(array $data): Order
    {
        return Order::create($data);
    }

    /**
     * Update an order.
     */
    public function update(Order $order, array $data): bool
    {
        return $order->update($data);
    }

    /**
     * Delete an order.
     */
    public function delete(Order $order): bool
    {
        return $order->delete();
    }

    /**
     * Update order status.
     */
    public function updateStatus(Order $order, string $status): bool
    {
        return $order->update(['status' => $status]);
    }

    /**
     * Mark order as paid.
     */
    public function markAsPaid(Order $order, array $paymentData): bool
    {
        return $order->update([
            'paid_at' => now(),
            'payment_method' => $paymentData['payment_method'] ?? null,
            'payment_intent_id' => $paymentData['payment_intent_id'] ?? null,
            'transaction_id' => $paymentData['transaction_id'] ?? null,
            'status' => 'processing',
        ]);
    }

    /**
     * Get total sales for a date range.
     */
    public function getTotalSales(?string $startDate = null, ?string $endDate = null): float
    {
        $query = Order::completed();

        if ($startDate) {
            $query->where('created_at', '>=', $startDate);
        }

        if ($endDate) {
            $query->where('created_at', '<=', $endDate);
        }

        return (float) $query->sum('total');
    }

    /**
     * Get order statistics.
     */
    public function getStatistics(): array
    {
        $totalOrders = Order::count();
        $completedOrders = Order::completed()->count();
        $pendingOrders = Order::pending()->count();
        $totalRevenue = Order::completed()->sum('total');

        $todayOrders = Order::whereDate('created_at', today())->count();
        $todayRevenue = Order::completed()
            ->whereDate('created_at', today())
            ->sum('total');

        $monthOrders = Order::whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->count();
        $monthRevenue = Order::completed()
            ->whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->sum('total');

        return [
            'total_orders' => $totalOrders,
            'completed_orders' => $completedOrders,
            'pending_orders' => $pendingOrders,
            'total_revenue' => $totalRevenue,
            'today_orders' => $todayOrders,
            'today_revenue' => $todayRevenue,
            'month_orders' => $monthOrders,
            'month_revenue' => $monthRevenue,
        ];
    }

    /**
     * Get user dashboard statistics.
     */
    public function getUserDashboardStats(int $userId): array
    {
        $totalOrders = Order::where('user_id', $userId)->count();
        $totalSpent = Order::where('user_id', $userId)
            ->whereIn('status', ['completed', 'processing'])
            ->sum('total');

        // Count downloadable products from completed orders
        $downloadsAvailable = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.user_id', $userId)
            ->where('orders.status', 'completed')
            ->count();

        // Get currency from the most recent order, default to USD
        $currency = Order::where('user_id', $userId)
            ->latest()
            ->value('currency') ?? 'USD';

        return [
            'total_orders' => $totalOrders,
            'total_spent' => $totalSpent,
            'downloads_available' => $downloadsAvailable,
            'currency' => $currency,
        ];
    }

    /**
     * Get recent orders for user dashboard.
     */
    public function getUserRecentOrders(int $userId, int $limit = 5): Collection
    {
        return Order::where('user_id', $userId)
            ->with(['items'])
            ->withCount('items')
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    /**
     * Check if a user has purchased a specific product.
     */
    public function hasUserPurchasedProduct(int $userId, int $productId): bool
    {
        return DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.user_id', $userId)
            ->where('order_items.product_id', $productId)
            ->where('orders.status', 'completed')
            ->exists();
    }
}
