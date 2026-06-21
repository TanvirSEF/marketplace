<?php

namespace App\Modules\Api\Contracts;

use App\Modules\Order\Models\OrderItem;
use App\Modules\User\Models\User;

interface PurchaseVerificationServiceInterface
{
    /**
     * Verify a purchase code.
     *
     * @param string $purchaseCode The purchase code to verify
     * @param User $seller The seller making the verification request
     * @return array{success: bool, data?: array, error?: string, code?: int}
     */
    public function verifyPurchaseCode(string $purchaseCode, User $seller): array;

    /**
     * Get purchase codes for a buyer.
     *
     * @param User $user The buyer
     * @return array
     */
    public function getBuyerPurchaseCodes(User $user): array;

    /**
     * Get sales data for a seller.
     *
     * @param User $seller The seller
     * @param int $perPage Items per page
     * @return array
     */
    public function getSellerSales(User $seller, int $perPage = 15): array;
}
