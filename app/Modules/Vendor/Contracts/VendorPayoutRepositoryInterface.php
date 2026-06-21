<?php

namespace App\Modules\Vendor\Contracts;

use App\Modules\Vendor\Models\PayoutRecord;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface VendorPayoutRepositoryInterface
{
    /**
     * Find a payout record by ID.
     */
    public function find(int $id): ?PayoutRecord;

    /**
     * Create a new payout record.
     */
    public function create(array $data): PayoutRecord;

    /**
     * Update a payout record.
     */
    public function update(PayoutRecord $payout, array $data): bool;

    /**
     * Get all payout records for a seller.
     */
    public function getForSeller(int $sellerId, int $perPage = 15): LengthAwarePaginator;

    /**
     * Get pending payouts.
     */
    public function getPending(int $perPage = 15): LengthAwarePaginator;

    /**
     * Get processing payouts.
     */
    public function getProcessing(int $perPage = 15): LengthAwarePaginator;

    /**
     * Get completed payouts.
     */
    public function getCompleted(int $perPage = 15): LengthAwarePaginator;

    /**
     * Get failed payouts.
     */
    public function getFailed(int $perPage = 15): LengthAwarePaginator;

    /**
     * Get total pending amount for a seller.
     */
    public function getPendingAmount(int $sellerId): float;

    /**
     * Get total paid amount for a seller.
     */
    public function getPaidAmount(int $sellerId): float;

    /**
     * Mark payout as processing.
     */
    public function markAsProcessing(PayoutRecord $payout, int $processedBy): bool;

    /**
     * Mark payout as completed.
     */
    public function markAsCompleted(PayoutRecord $payout, string $transactionReference): bool;

    /**
     * Mark payout as failed.
     */
    public function markAsFailed(PayoutRecord $payout, string $reason): bool;

    /**
     * Get payout statistics.
     */
    public function getStatistics(): array;

    /**
     * Get available earnings for payout (completed orders without payout).
     */
    public function getAvailableEarnings(int $sellerId): float;
}
