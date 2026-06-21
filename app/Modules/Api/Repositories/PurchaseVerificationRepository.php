<?php

namespace App\Modules\Api\Repositories;

use App\Modules\Api\Contracts\PurchaseVerificationRepositoryInterface;
use App\Modules\Order\Models\OrderItem;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class PurchaseVerificationRepository implements PurchaseVerificationRepositoryInterface
{
    /**
     * Find an order item by purchase code.
     */
    public function findByPurchaseCode(string $purchaseCode): ?OrderItem
    {
        return OrderItem::with(['order.user', 'product', 'seller'])
            ->where('purchase_code', strtoupper($purchaseCode))
            ->first();
    }

    /**
     * Get all order items for a specific seller.
     */
    public function getSellerOrderItems(int $sellerId, int $perPage = 15): LengthAwarePaginator
    {
        return OrderItem::with(['order.user', 'product'])
            ->where('seller_id', $sellerId)
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    /**
     * Get purchase codes for a buyer.
     */
    public function getBuyerPurchaseCodes(int $userId): Collection
    {
        return OrderItem::with(['product', 'seller'])
            ->whereHas('order', function ($query) use ($userId) {
                $query->where('user_id', $userId)
                    ->where('status', 'completed');
            })
            ->whereNotNull('purchase_code')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Check if a purchase code belongs to a seller's product.
     */
    public function belongsToSeller(OrderItem $orderItem, int $sellerId): bool
    {
        return $orderItem->seller_id === $sellerId;
    }

    /**
     * Generate a unique purchase code.
     * Format: XXXX-XXXX-XXXX-XXXX (16 characters with dashes)
     */
    public function generatePurchaseCode(): string
    {
        do {
            // Generate 16 random bytes and format them
            $code = sprintf(
                '%s-%s-%s-%s',
                strtoupper(bin2hex(random_bytes(2))),
                strtoupper(bin2hex(random_bytes(2))),
                strtoupper(bin2hex(random_bytes(2))),
                strtoupper(bin2hex(random_bytes(2)))
            );
        } while ($this->codeExists($code));

        return $code;
    }

    /**
     * Check if a purchase code already exists.
     */
    private function codeExists(string $code): bool
    {
        return OrderItem::where('purchase_code', $code)->exists();
    }

    /**
     * Update support expiration date.
     */
    public function updateSupportUntil(OrderItem $orderItem, \DateTimeInterface $supportUntil): bool
    {
        return $orderItem->update([
            'support_until' => $supportUntil,
        ]);
    }

    /**
     * Mark an order item as refunded.
     */
    public function markAsRefunded(OrderItem $orderItem): bool
    {
        return $orderItem->update([
            'refunded_at' => now(),
        ]);
    }

    /**
     * Get verification statistics for a seller.
     */
    public function getSellerVerificationStats(int $sellerId): array
    {
        $totalSales = OrderItem::where('seller_id', $sellerId)
            ->whereHas('order', fn ($q) => $q->where('status', 'completed'))
            ->count();

        $activeLicenses = OrderItem::where('seller_id', $sellerId)
            ->whereHas('order', fn ($q) => $q->where('status', 'completed'))
            ->whereNull('refunded_at')
            ->where(function ($q) {
                $q->whereNull('support_until')
                    ->orWhere('support_until', '>', now());
            })
            ->count();

        $refundedLicenses = OrderItem::where('seller_id', $sellerId)
            ->whereNotNull('refunded_at')
            ->count();

        $expiredSupport = OrderItem::where('seller_id', $sellerId)
            ->whereHas('order', fn ($q) => $q->where('status', 'completed'))
            ->whereNull('refunded_at')
            ->whereNotNull('support_until')
            ->where('support_until', '<=', now())
            ->count();

        return [
            'total_sales' => $totalSales,
            'active_licenses' => $activeLicenses,
            'refunded_licenses' => $refundedLicenses,
            'expired_support' => $expiredSupport,
        ];
    }
}
