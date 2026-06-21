<?php

namespace App\Modules\Api\Services;

use App\Modules\Api\Contracts\PurchaseVerificationRepositoryInterface;
use App\Modules\Api\Contracts\PurchaseVerificationServiceInterface;
use App\Modules\Order\Models\OrderItem;
use App\Modules\User\Models\User;

class PurchaseVerificationService implements PurchaseVerificationServiceInterface
{
    public function __construct(
        protected PurchaseVerificationRepositoryInterface $repository
    ) {}

    /**
     * Verify a purchase code.
     *
     * @param string $purchaseCode The purchase code to verify
     * @param User $seller The seller making the verification request
     * @return array{success: bool, data?: array, error?: string, code?: int}
     */
    public function verifyPurchaseCode(string $purchaseCode, User $seller): array
    {
        // 1. Find the purchase by code
        $orderItem = $this->repository->findByPurchaseCode($purchaseCode);

        if (!$orderItem) {
            return [
                'success' => false,
                'error' => 'Invalid purchase code',
                'code' => 404,
            ];
        }

        // 2. Ensure the code belongs to an item owned by this seller
        if (!$this->repository->belongsToSeller($orderItem, $seller->id)) {
            return [
                'success' => false,
                'error' => 'This purchase code does not belong to your products',
                'code' => 403,
            ];
        }

        // 3. Check if the order is completed
        if (!$orderItem->order || !$orderItem->order->isCompleted()) {
            return [
                'success' => false,
                'error' => 'This purchase is not yet completed',
                'code' => 400,
            ];
        }

        // 4. Check for refunds
        if ($orderItem->refunded_at !== null) {
            return [
                'success' => false,
                'error' => 'This purchase has been refunded',
                'code' => 410,
            ];
        }

        // 5. Build and return the verification data
        return [
            'success' => true,
            'data' => $this->formatVerificationData($orderItem),
        ];
    }

    /**
     * Format the verification response data.
     */
    protected function formatVerificationData(OrderItem $orderItem): array
    {
        $supportUntil = $orderItem->support_until;
        $isSupportActive = $supportUntil ? now()->isBefore($supportUntil) : true;

        return [
            'purchase_code' => $orderItem->purchase_code,
            'license_type' => $orderItem->license_type,
            'item' => [
                'id' => $orderItem->product_id,
                'name' => $orderItem->product_title,
                'slug' => $orderItem->product_slug,
                'version' => $orderItem->product_version,
            ],
            'buyer' => [
                'id' => $orderItem->order->user_id,
                'username' => $orderItem->order->user->username ?? $orderItem->order->user->name,
                'email_hash' => $this->hashEmail($orderItem->order->user->email ?? ''),
            ],
            'price' => [
                'amount' => (float) $orderItem->price,
                'currency' => $orderItem->currency,
            ],
            'purchased_at' => $orderItem->created_at->toIso8601String(),
            'support_until' => $supportUntil?->toIso8601String(),
            'support_active' => $isSupportActive,
        ];
    }

    /**
     * Hash an email for privacy-safe identification.
     */
    protected function hashEmail(string $email): string
    {
        return hash('sha256', strtolower(trim($email)));
    }

    /**
     * Get purchase codes for a buyer.
     *
     * @param User $user The buyer
     * @return array
     */
    public function getBuyerPurchaseCodes(User $user): array
    {
        $items = $this->repository->getBuyerPurchaseCodes($user->id);

        return $items->map(function (OrderItem $item) {
            return [
                'id' => $item->id,
                'purchase_code' => $item->purchase_code,
                'license_type' => $item->license_type,
                'product_name' => $item->product_title,
                'product_slug' => $item->product_slug,
                'seller_name' => $item->seller_name,
                'purchased_at' => $item->created_at->toIso8601String(),
                'support_until' => $item->support_until?->toIso8601String(),
                'support_active' => $item->support_until ? now()->isBefore($item->support_until) : true,
            ];
        })->toArray();
    }

    /**
     * Get sales data for a seller.
     *
     * @param User $seller The seller
     * @param int $perPage Items per page
     * @return array
     */
    public function getSellerSales(User $seller, int $perPage = 15): array
    {
        $items = $this->repository->getSellerOrderItems($seller->id, $perPage);

        // Transform the paginated items
        $transformedItems = collect($items->items())->map(function (OrderItem $item) {
            return [
                'id' => $item->id,
                'purchase_code' => $item->purchase_code,
                'license_type' => $item->license_type,
                'product_name' => $item->product_title,
                'buyer_name' => $item->order->user->name ?? 'Unknown',
                'price' => (float) $item->price,
                'currency' => $item->currency,
                'purchased_at' => $item->created_at->toIso8601String(),
                'support_until' => $item->support_until?->toIso8601String(),
                'refunded_at' => $item->refunded_at?->toIso8601String(),
            ];
        })->toArray();

        return [
            'data' => $transformedItems,
            'meta' => [
                'current_page' => $items->currentPage(),
                'last_page' => $items->lastPage(),
                'per_page' => $items->perPage(),
                'total' => $items->total(),
            ],
        ];
    }
}
