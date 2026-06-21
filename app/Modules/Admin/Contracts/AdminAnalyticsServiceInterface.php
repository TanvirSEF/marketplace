<?php

namespace App\Modules\Admin\Contracts;

interface AdminAnalyticsServiceInterface
{
    /**
     * Get overview metrics for admin dashboard.
     *
     * @return array{
     *     total_users: int,
     *     total_products: int,
     *     total_orders: int,
     *     total_revenue: float,
     *     pending_sellers: int,
     *     pending_products: int,
     *     recent_sales: int
     * }
     */
    public function getOverviewMetrics(): array;

    /**
     * Get sales metrics for a date range.
     *
     * @return array{
     *     total_sales: int,
     *     total_orders: int,
     *     average_order_value: float,
     *     sales_by_day: array
     * }
     */
    public function getSalesMetrics(?string $startDate = null, ?string $endDate = null): array;

    /**
     * Get revenue metrics for a date range.
     *
     * @return array{
     *     total_revenue: float,
     *     platform_fees: float,
     *     seller_payouts: float,
     *     revenue_by_day: array
     * }
     */
    public function getRevenueMetrics(?string $startDate = null, ?string $endDate = null): array;

    /**
     * Get top selling products.
     *
     * @return array<int, array{
     *     id: int,
     *     title: string,
     *     seller_name: string,
     *     total_sales: int,
     *     total_revenue: float
     * }>
     */
    public function getTopProducts(int $limit = 10): array;

    /**
     * Get top performing sellers.
     *
     * @return array<int, array{
     *     id: int,
     *     name: string,
     *     total_sales: int,
     *     total_revenue: float,
     *     product_count: int
     * }>
     */
    public function getTopSellers(int $limit = 10): array;

    /**
     * Get sales breakdown by product category.
     *
     * @return array<int, array{
     *     category: string,
     *     total_sales: int,
     *     total_revenue: float,
     *     total_orders: int
     * }>
     */
    public function getSalesByCategory(?string $startDate = null, ?string $endDate = null): array;
}
