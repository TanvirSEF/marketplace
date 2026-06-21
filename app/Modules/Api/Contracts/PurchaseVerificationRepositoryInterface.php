<?php

namespace App\Modules\Api\Contracts;

use App\Modules\Order\Models\OrderItem;
use Illuminate\Database\Eloquent\Collection;

interface PurchaseVerificationRepositoryInterface
{
    /**
     * Find an order item by purchase code.
     */
    public function findByPurchaseCode(string $purchaseCode): ?OrderItem;

    /**
     * Get all order items for a specific seller.
     */
    public function getSellerOrderItems(int $sellerId, int $perPage = 15): \Illuminate\Contracts\Pagination\LengthAwarePaginator;

    /**
     * Get purchase codes for a buyer.
     */
    public function getBuyerPurchaseCodes(int $userId): Collection;

    /**
     * Check if a purchase code belongs to a seller's product.
     */
    public function belongsToSeller(OrderItem $orderItem, int $sellerId): bool;

    /**
     * Generate a unique purchase code.
     */
    public function generatePurchaseCode(): string;

    /**
     * Update support expiration date.
     */
    public function updateSupportUntil(OrderItem $orderItem, \DateTimeInterface $supportUntil): bool;

    /**
     * Mark an order item as refunded.
     */
    public function markAsRefunded(OrderItem $orderItem): bool;
}
