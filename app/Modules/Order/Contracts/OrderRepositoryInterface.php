<?php

namespace App\Modules\Order\Contracts;

use App\Modules\Order\Models\Order;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface OrderRepositoryInterface
{
    /**
     * Find an order by ID.
     */
    public function find(int $id): ?Order;

    /**
     * Find an order by order number.
     */
    public function findByOrderNumber(string $orderNumber): ?Order;

    /**
     * Find an order by payment intent ID.
     */
    public function findByPaymentIntent(string $paymentIntentId): ?Order;

    /**
     * Get orders for a specific user.
     */
    public function getUserOrders(int $userId, int $perPage = 15): LengthAwarePaginator;

    /**
     * Get orders containing products from a specific seller.
     */
    public function getSellerOrders(int $sellerId, int $perPage = 15): LengthAwarePaginator;

    /**
     * Get orders by status.
     */
    public function getByStatus(string $status, int $perPage = 15): LengthAwarePaginator;

    /**
     * Get recent orders.
     */
    public function getRecent(int $limit = 10): Collection;

    /**
     * Create a new order.
     */
    public function create(array $data): Order;

    /**
     * Update an order.
     */
    public function update(Order $order, array $data): bool;

    /**
     * Delete an order.
     */
    public function delete(Order $order): bool;

    /**
     * Update order status.
     */
    public function updateStatus(Order $order, string $status): bool;

    /**
     * Mark order as paid.
     */
    public function markAsPaid(Order $order, array $paymentData): bool;

    /**
     * Get total sales for a date range.
     */
    public function getTotalSales(?string $startDate = null, ?string $endDate = null): float;

    /**
     * Get order statistics.
     */
    public function getStatistics(): array;

    /**
     * Get user dashboard statistics.
     */
    public function getUserDashboardStats(int $userId): array;

    /**
     * Get recent orders for user dashboard.
     */
    public function getUserRecentOrders(int $userId, int $limit = 5): Collection;

    /**
     * Check if a user has purchased a specific product.
     */
    public function hasUserPurchasedProduct(int $userId, int $productId): bool;
}
