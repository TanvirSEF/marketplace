<?php

namespace App\Modules\Vendor\Repositories;

use App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface;
use App\Modules\Vendor\Models\PayoutRecord;
use App\Modules\Vendor\Models\SellerProfile;
use App\Modules\Vendor\Models\SellerTransaction;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class SellerPaymentRepository implements SellerPaymentRepositoryInterface
{
    /**
     * Get transaction by ID.
     */
    public function findTransaction(int $id): ?SellerTransaction
    {
        return SellerTransaction::find($id);
    }

    /**
     * Get transactions for a seller with pagination.
     */
    public function getTransactionsForSeller(int $sellerId, array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = SellerTransaction::forSeller($sellerId)
            ->orderBy('created_at', 'desc');

        // Filter by type
        if (! empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        // Filter by status
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        // Filter by date range
        if (! empty($filters['period'])) {
            $days = (int) $filters['period'];
            $query->where('created_at', '>=', now()->subDays($days));
        }

        // Eager load relationships
        $query->with(['payout']);

        return $query->paginate($perPage);
    }

    /**
     * Create a new transaction.
     */
    public function createTransaction(array $data): SellerTransaction
    {
        return SellerTransaction::create($data);
    }

    /**
     * Update transaction status.
     */
    public function updateTransactionStatus(SellerTransaction $transaction, string $status): bool
    {
        return $transaction->update([
            'status' => $status,
            'processed_at' => $status === SellerTransaction::STATUS_COMPLETED ? now() : null,
        ]);
    }

    /**
     * Get total earnings for a seller.
     */
    public function getTotalEarnings(int $sellerId): float
    {
        $clearingDays = config('marketplace.payout.clearing_days', 14);
        $cutoffDate = now()->subDays($clearingDays);

        return (float) SellerTransaction::forSeller($sellerId)
            ->completed()
            ->sales()
            ->where('created_at', '<=', $cutoffDate)
            ->sum('amount');
    }

    /**
     * Get available earnings for a seller.
     */
    public function getAvailableEarnings(int $sellerId): float
    {
        $clearingDays = config('marketplace.payout.clearing_days', 14);
        $cutoffDate = now()->subDays($clearingDays);

        $totalEarnings = SellerTransaction::forSeller($sellerId)
            ->completed()
            ->sales()
            ->where('created_at', '<=', $cutoffDate)
            ->sum('amount');

        $totalPayouts = SellerTransaction::forSeller($sellerId)
            ->completed()
            ->whereIn('type', [SellerTransaction::TYPE_PAYOUT, SellerTransaction::TYPE_REFUND])
            ->sum('amount');

        $pendingPayouts = PayoutRecord::forSeller($sellerId)
            ->whereIn('status', ['pending', 'processing'])
            ->sum('amount');

        return max(0, $totalEarnings - $totalPayouts - $pendingPayouts);
    }

    /**
     * Get pending earnings for a seller.
     */
    public function getPendingEarnings(int $sellerId): float
    {
        return (float) PayoutRecord::forSeller($sellerId)
            ->whereIn('status', ['pending', 'processing'])
            ->sum('amount');
    }

    public function getClearingEarnings(int $sellerId): float
    {
        $clearingDays = config('marketplace.payout.clearing_days', 14);
        $cutoffDate = now()->subDays($clearingDays);

        return (float) SellerTransaction::forSeller($sellerId)
            ->completed()
            ->sales()
            ->where('created_at', '>', $cutoffDate)
            ->sum('amount');
    }

    /**
     * Get total payouts for a seller.
     */
    public function getTotalPayouts(int $sellerId): float
    {
        return (float) PayoutRecord::forSeller($sellerId)
            ->completed()
            ->sum('amount');
    }

    /**
     * Get payout summary for a seller.
     */
    public function getPayoutSummary(int $sellerId): array
    {
        return [
            'total_earnings' => $this->getTotalEarnings($sellerId),
            'available_earnings' => $this->getAvailableEarnings($sellerId),
            'pending_earnings' => $this->getPendingEarnings($sellerId),
            'clearing_earnings' => $this->getClearingEarnings($sellerId),
            'total_payouts' => $this->getTotalPayouts($sellerId),
            'currency' => config('marketplace.payout.currency', 'USD'),
            'pending_payouts_count' => $this->getPendingPayoutsCount($sellerId),
            'clearing_days' => config('marketplace.payout.clearing_days', 14),
        ];
    }

    /**
     * Get payouts for a seller with pagination.
     */
    public function getPayoutsForSeller(int $sellerId, array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = PayoutRecord::forSeller($sellerId)
            ->orderBy('created_at', 'desc');

        // Filter by status
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->paginate($perPage);
    }

    /**
     * Create a withdrawal request.
     */
    public function createWithdrawalRequest(int $sellerId, float $amount, ?string $notes = null): PayoutRecord
    {
        return DB::transaction(function () use ($sellerId, $amount, $notes) {
            // Create the payout record
            $payout = PayoutRecord::create([
                'seller_id' => $sellerId,
                'amount' => $amount,
                'currency' => config('marketplace.payout.currency', 'USD'),
                'period_start' => now()->subDays(30)->startOfDay(),
                'period_end' => now()->endOfDay(),
                'status' => 'pending',
                'notes' => $notes ?? 'Seller withdrawal request',
            ]);

            // Create corresponding transaction
            $this->createTransaction([
                'seller_id' => $sellerId,
                'type' => SellerTransaction::TYPE_PAYOUT,
                'amount' => $amount,
                'currency' => config('marketplace.payout.currency', 'USD'),
                'status' => SellerTransaction::STATUS_PENDING,
                'description' => 'Withdrawal request',
                'reference_type' => PayoutRecord::class,
                'reference_id' => $payout->id,
                'payout_id' => $payout->id,
            ]);

            return $payout;
        });
    }

    /**
     * Get pending payouts count for a seller.
     */
    public function getPendingPayoutsCount(int $sellerId): int
    {
        return PayoutRecord::forSeller($sellerId)
            ->whereIn('status', ['pending', 'processing'])
            ->count();
    }

    /**
     * Get seller payout settings.
     */
    public function getPayoutSettings(int $sellerId): ?object
    {
        return SellerProfile::where('user_id', $sellerId)->first();
    }

    /**
     * Update seller payout settings.
     */
    public function updatePayoutSettings(int $sellerId, array $data): bool
    {
        $profile = SellerProfile::where('user_id', $sellerId)->first();

        if (! $profile) {
            return false;
        }

        // Extract payout-specific settings
        $payoutSettings = [
            'payout_method' => $data['payout_method'] ?? null,
            'payout_schedule' => $data['payout_schedule'] ?? 'manual',
            'minimum_payout_amount' => $data['minimum_payout_amount'] ?? 50,
            'bank_account_name' => $data['bank_account_name'] ?? null,
            'bank_name' => $data['bank_name'] ?? null,
            'bank_account_number' => $data['bank_account_number'] ?? null,
            'bank_routing_number' => $data['bank_routing_number'] ?? null,
            'bank_swift_code' => $data['bank_swift_code'] ?? null,
            'bank_country' => $data['bank_country'] ?? null,
            'paypal_email' => $data['paypal_email'] ?? null,
            'stripe_account_id' => $data['stripe_account_id'] ?? null,
            'tax_id' => $data['tax_id'] ?? null,
            'tax_country' => $data['tax_country'] ?? null,
        ];

        // Store payout settings in the profile's settings JSON field or separate table
        // For now, we'll use a JSON column approach
        $currentSettings = $profile->settings ?? [];
        $profile->settings = array_merge($currentSettings, ['payout' => $payoutSettings]);

        return $profile->save();
    }

    /**
     * Get transactions for a specific period.
     */
    public function getTransactionsForPeriod(int $sellerId, string $startDate, string $endDate): Collection
    {
        return SellerTransaction::forSeller($sellerId)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Update Stripe account ID for a seller.
     */
    public function updateStripeAccountId(int $sellerId, string $stripeAccountId): bool
    {
        $profile = SellerProfile::where('user_id', $sellerId)->first();

        if (! $profile) {
            return false;
        }

        // Update payout settings with Stripe account ID
        $currentSettings = $profile->settings ?? [];
        $payoutSettings = $currentSettings['payout'] ?? [];
        $payoutSettings['payout_method'] = 'stripe';
        $payoutSettings['stripe_account_id'] = $stripeAccountId;
        $profile->settings = array_merge($currentSettings, ['payout' => $payoutSettings]);

        return $profile->save();
    }
}
