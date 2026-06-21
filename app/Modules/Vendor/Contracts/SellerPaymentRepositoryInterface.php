<?php

namespace App\Modules\Vendor\Contracts;

use App\Modules\Vendor\Models\PayoutRecord;
use App\Modules\Vendor\Models\SellerTransaction;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface SellerPaymentRepositoryInterface
{
    /**
     * Get transaction by ID.
     */
    public function findTransaction(int $id): ?SellerTransaction;

    /**
     * Get transactions for a seller with pagination.
     */
    public function getTransactionsForSeller(int $sellerId, array $filters = [], int $perPage = 15): LengthAwarePaginator;

    /**
     * Create a new transaction.
     */
    public function createTransaction(array $data): SellerTransaction;

    /**
     * Update transaction status.
     */
    public function updateTransactionStatus(SellerTransaction $transaction, string $status): bool;

    /**
     * Get total earnings for a seller.
     */
    public function getTotalEarnings(int $sellerId): float;

    /**
     * Get available earnings for a seller.
     */
    public function getAvailableEarnings(int $sellerId): float;

    /**
     * Get pending earnings for a seller.
     */
    public function getPendingEarnings(int $sellerId): float;

    /**
     * Get earnings in clearing period for a seller.
     */
    public function getClearingEarnings(int $sellerId): float;

    /**
     * Get total payouts for a seller.
     */
    public function getTotalPayouts(int $sellerId): float;

    /**
     * Get payout summary for a seller.
     */
    public function getPayoutSummary(int $sellerId): array;

    /**
     * Get payouts for a seller with pagination.
     */
    public function getPayoutsForSeller(int $sellerId, array $filters = [], int $perPage = 15): LengthAwarePaginator;

    /**
     * Create a withdrawal request.
     */
    public function createWithdrawalRequest(int $sellerId, float $amount, ?string $notes = null): PayoutRecord;

    /**
     * Get pending payouts count for a seller.
     */
    public function getPendingPayoutsCount(int $sellerId): int;

    /**
     * Get seller payout settings.
     */
    public function getPayoutSettings(int $sellerId): ?object;

    /**
     * Update seller payout settings.
     */
    public function updatePayoutSettings(int $sellerId, array $data): bool;

    /**
     * Get transactions for a specific period.
     */
    public function getTransactionsForPeriod(int $sellerId, string $startDate, string $endDate): Collection;

    /**
     * Update Stripe account ID for a seller.
     */
    public function updateStripeAccountId(int $sellerId, string $stripeAccountId): bool;
}
