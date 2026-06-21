<?php

namespace App\Modules\Vendor\Services;

use App\Modules\User\Models\User;
use App\Modules\Vendor\Contracts\VendorPayoutRepositoryInterface;
use App\Modules\Vendor\Models\PayoutRecord;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class VendorPayoutService
{
    public function __construct(
        private readonly VendorPayoutRepositoryInterface $payoutRepository
    ) {}

    /**
     * Get payout record by ID.
     */
    public function getPayout(int $id): ?PayoutRecord
    {
        return $this->payoutRepository->find($id);
    }

    /**
     * Get all payouts for a seller.
     */
    public function getSellerPayouts(int $sellerId, int $perPage = 15): LengthAwarePaginator
    {
        return $this->payoutRepository->getForSeller($sellerId, $perPage);
    }

    /**
     * Get pending payouts (admin only).
     */
    public function getPendingPayouts(int $perPage = 15): LengthAwarePaginator
    {
        return $this->payoutRepository->getPending($perPage);
    }

    /**
     * Get processing payouts (admin only).
     */
    public function getProcessingPayouts(int $perPage = 15): LengthAwarePaginator
    {
        return $this->payoutRepository->getProcessing($perPage);
    }

    /**
     * Get completed payouts (admin only).
     */
    public function getCompletedPayouts(int $perPage = 15): LengthAwarePaginator
    {
        return $this->payoutRepository->getCompleted($perPage);
    }

    /**
     * Get failed payouts (admin only).
     */
    public function getFailedPayouts(int $perPage = 15): LengthAwarePaginator
    {
        return $this->payoutRepository->getFailed($perPage);
    }

    /**
     * Get seller payout summary.
     */
    public function getSellerPayoutSummary(int $sellerId): array
    {
        $pendingAmount = $this->payoutRepository->getPendingAmount($sellerId);
        $paidAmount = $this->payoutRepository->getPaidAmount($sellerId);
        $availableEarnings = $this->payoutRepository->getAvailableEarnings($sellerId);

        return [
            'pending_amount' => $pendingAmount,
            'paid_amount' => $paidAmount,
            'available_earnings' => $availableEarnings,
            'total_earnings' => $paidAmount + $pendingAmount + $availableEarnings,
        ];
    }

    /**
     * Create a new payout request (admin only).
     */
    public function createPayout(int $sellerId, float $amount, ?string $notes = null, bool $skipEarningsCheck = false): PayoutRecord
    {
        // Check if seller has enough available earnings (skip for admin adjustments)
        if (!$skipEarningsCheck) {
            $availableEarnings = $this->payoutRepository->getAvailableEarnings($sellerId);

            if ($amount > $availableEarnings) {
                throw new \Exception('Insufficient available earnings for this payout amount.');
            }
        }

        // Check minimum payout amount
        $minimumPayout = config('marketplace.payout.minimum_amount', 10.00);
        if ($amount < $minimumPayout) {
            throw new \Exception("Minimum payout amount is {$minimumPayout}.");
        }

        return DB::transaction(function () use ($sellerId, $amount, $notes) {
            $periodStart = now()->subDays(30)->startOfDay();
            $periodEnd = now()->endOfDay();

            return $this->payoutRepository->create([
                'seller_id' => $sellerId,
                'amount' => $amount,
                'currency' => config('marketplace.payout.currency', 'USD'),
                'period_start' => $periodStart,
                'period_end' => $periodEnd,
                'status' => 'pending',
                'notes' => $notes,
            ]);
        });
    }

    /**
     * Process a payout - mark as processing (admin only).
     */
    public function processPayout(PayoutRecord $payout, User $admin): bool
    {
        if (!$payout->isPending()) {
            throw new \Exception('Only pending payouts can be processed.');
        }

        return $this->payoutRepository->markAsProcessing($payout, $admin->id);
    }

    /**
     * Complete a payout - mark as completed (admin only).
     */
    public function completePayout(PayoutRecord $payout, string $transactionReference): bool
    {
        if (!$payout->isProcessing()) {
            throw new \Exception('Only processing payouts can be completed.');
        }

        return $this->payoutRepository->markAsCompleted($payout, $transactionReference);
    }

    /**
     * Fail a payout - mark as failed (admin only).
     */
    public function failPayout(PayoutRecord $payout, string $reason): bool
    {
        if ($payout->isCompleted()) {
            throw new \Exception('Completed payouts cannot be marked as failed.');
        }

        return $this->payoutRepository->markAsFailed($payout, $reason);
    }

    /**
     * Get payout statistics (admin only).
     */
    public function getStatistics(): array
    {
        return $this->payoutRepository->getStatistics();
    }

    /**
     * Get available earnings for a seller.
     */
    public function getAvailableEarnings(int $sellerId): float
    {
        return $this->payoutRepository->getAvailableEarnings($sellerId);
    }

    /**
     * Request a withdrawal by seller.
     */
    public function requestWithdrawal(int $sellerId, float $amount, ?string $notes = null): PayoutRecord
    {
        // Sellers can only request up to their available earnings
        $availableEarnings = $this->payoutRepository->getAvailableEarnings($sellerId);

        if ($amount > $availableEarnings) {
            throw new \Exception('Insufficient available earnings for this withdrawal amount.');
        }

        // Check minimum withdrawal amount
        $minimumWithdrawal = config('marketplace.payout.minimum_withdrawal', 10.00);
        if ($amount < $minimumWithdrawal) {
            throw new \Exception("Minimum withdrawal amount is {$minimumWithdrawal}.");
        }

        return DB::transaction(function () use ($sellerId, $amount, $notes) {
            $periodStart = now()->subDays(30)->startOfDay();
            $periodEnd = now()->endOfDay();

            return $this->payoutRepository->create([
                'seller_id' => $sellerId,
                'amount' => $amount,
                'currency' => config('marketplace.payout.currency', 'USD'),
                'period_start' => $periodStart,
                'period_end' => $periodEnd,
                'status' => 'pending',
                'notes' => $notes ?? 'Seller withdrawal request',
            ]);
        });
    }
}
