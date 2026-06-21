<?php

namespace App\Modules\Core\Services;

use App\Modules\Core\Contracts\DashboardServiceInterface;
use App\Modules\Order\Contracts\OrderRepositoryInterface;

class DashboardService implements DashboardServiceInterface
{
    public function __construct(
        private OrderRepositoryInterface $orderRepository
    ) {}

    /**
     * Get dashboard data for the authenticated user.
     */
    public function getUserDashboardData(int $userId): array
    {
        // Get user statistics
        $stats = $this->orderRepository->getUserDashboardStats($userId);

        // Get recent orders (limit to 5 for dashboard)
        $recentOrders = $this->orderRepository->getUserRecentOrders($userId, 5);

        // Transform orders to match frontend expectations
        $formattedOrders = $recentOrders->map(function ($order) {
            return [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'total' => $order->total,
                'currency' => $order->currency,
                'status' => $order->status,
                'created_at' => $order->created_at->toIso8601String(),
                'items_count' => $order->items_count,
            ];
        })->values()->all();

        return [
            'stats' => [
                'total_orders' => $stats['total_orders'],
                'total_spent' => $stats['total_spent'],
                'downloads_available' => $stats['downloads_available'],
                'currency' => $stats['currency'],
            ],
            'recent_orders' => $formattedOrders,
        ];
    }
}
