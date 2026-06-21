<?php

namespace App\Modules\Vendor\Repositories;

use App\Modules\Vendor\Contracts\VendorPayoutRepositoryInterface;
use App\Modules\Vendor\Models\PayoutRecord;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class VendorPayoutRepository implements VendorPayoutRepositoryInterface
{
    /**
     * Find a payout record by ID.
     */
    public function find(int $id): ?PayoutRecord
    {
        return PayoutRecord::with(['seller', 'processedBy'])->find($id);
    }

    /**
     * Create a new payout record.
     */
    public function create(array $data): PayoutRecord
    {
        return PayoutRecord::create($data);
    }

    /**
     * Update a payout record.
     */
    public function update(PayoutRecord $payout, array $data): bool
    {
        return $payout->update($data);
    }

    /**
     * Get all payout records for a seller.
     */
    public function getForSeller(int $sellerId, int $perPage = 15): LengthAwarePaginator
    {
        return PayoutRecord::where('seller_id', $sellerId)
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Get pending payouts.
     */
    public function getPending(int $perPage = 15): LengthAwarePaginator
    {
        return PayoutRecord::with(['user'])
            ->pending()
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Get processing payouts.
     */
    public function getProcessing(int $perPage = 15): LengthAwarePaginator
    {
        return PayoutRecord::with(['user'])
            ->processing()
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Get completed payouts.
     */
    public function getCompleted(int $perPage = 15): LengthAwarePaginator
    {
        return PayoutRecord::with(['user'])
            ->completed()
            ->latest('processed_at')
            ->paginate($perPage);
    }

    /**
     * Get failed payouts.
     */
    public function getFailed(int $perPage = 15): LengthAwarePaginator
    {
        return PayoutRecord::with(['user'])
            ->failed()
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Get total pending amount for a seller.
     */
    public function getPendingAmount(int $sellerId): float
    {
        return (float) PayoutRecord::where('seller_id', $sellerId)
            ->whereIn('status', ['pending', 'processing'])
            ->sum('amount');
    }

    /**
     * Get total paid amount for a seller.
     */
    public function getPaidAmount(int $sellerId): float
    {
        return (float) PayoutRecord::where('seller_id', $sellerId)
            ->where('status', 'completed')
            ->sum('amount');
    }

    /**
     * Mark payout as processing.
     */
    public function markAsProcessing(PayoutRecord $payout, int $processedBy): bool
    {
        return $payout->update([
            'status' => 'processing',
            'processed_by' => $processedBy,
            'processed_at' => now(),
        ]);
    }

    /**
     * Mark payout as completed.
     */
    public function markAsCompleted(PayoutRecord $payout, string $transactionReference): bool
    {
        return $payout->update([
            'status' => 'completed',
            'processed_at' => now(),
            'transaction_reference' => $transactionReference,
        ]);
    }

    /**
     * Mark payout as failed.
     */
    public function markAsFailed(PayoutRecord $payout, string $reason): bool
    {
        return $payout->update([
            'status' => 'failed',
            'failure_reason' => $reason,
            'processed_at' => now(),
        ]);
    }

    /**
     * Get payout statistics.
     */
    public function getStatistics(): array
    {
        $pendingCount = PayoutRecord::where('status', 'pending')->count();
        $processingCount = PayoutRecord::where('status', 'processing')->count();
        $completedCount = PayoutRecord::where('status', 'completed')->count();
        $failedCount = PayoutRecord::where('status', 'failed')->count();
        $pendingAmount = (float) PayoutRecord::where('status', 'pending')->sum('amount');
        $processingAmount = (float) PayoutRecord::where('status', 'processing')->sum('amount');
        $completedAmount = (float) PayoutRecord::where('status', 'completed')->sum('amount');
        $failedAmount = (float) PayoutRecord::where('status', 'failed')->sum('amount');

        return [
            'total' => PayoutRecord::count(),
            'pending' => $pendingCount,
            'processing' => $processingCount,
            'completed' => $completedCount,
            'failed' => $failedCount,
            'total_amount_pending' => $pendingAmount,
            'total_amount_processing' => $processingAmount,
            'total_amount_paid' => $completedAmount,
            'total_count' => $pendingCount + $processingCount + $completedCount + $failedCount,
            'total_amount' => $pendingAmount + $processingAmount + $completedAmount + $failedAmount,
            'pending_count' => $pendingCount,
            'pending_amount' => $pendingAmount,
            'processing_count' => $processingCount,
            'processing_amount' => $processingAmount,
            'completed_count' => $completedCount,
            'completed_amount' => $completedAmount,
            'failed_count' => $failedCount,
            'failed_amount' => $failedAmount,
        ];
    }

    /**
     * Get available earnings for payout (completed orders without payout).
     */
    public function getAvailableEarnings(int $sellerId): float
    {
        $clearingDays = config('marketplace.payout.clearing_days', 14);
        $cutoffDate = now()->subDays($clearingDays);

        $totalEarnings = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('order_items.seller_id', $sellerId)
            ->where('orders.status', 'completed')
            ->where('orders.paid_at', '<=', $cutoffDate)
            ->sum('order_items.seller_earnings');

        $payoutAmount = (float) PayoutRecord::where('seller_id', $sellerId)
            ->whereIn('status', ['pending', 'processing', 'completed'])
            ->sum('amount');

        return max(0, (float) $totalEarnings - $payoutAmount);
    }
}
