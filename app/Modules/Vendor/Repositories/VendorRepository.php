<?php

namespace App\Modules\Vendor\Repositories;

use App\Modules\Vendor\Contracts\VendorRepositoryInterface;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class VendorRepository implements VendorRepositoryInterface
{
    /**
     * Find a seller profile by ID.
     */
    public function find(int $id): ?SellerProfile
    {
        return SellerProfile::with(['user', 'approvedBy'])->find($id);
    }

    /**
     * Find a seller profile by user ID.
     */
    public function findByUserId(int $userId): ?SellerProfile
    {
        return SellerProfile::with(['user', 'approvedBy'])
            ->where('user_id', $userId)
            ->first();
    }

    /**
     * Create a new seller profile.
     */
    public function create(array $data): SellerProfile
    {
        return SellerProfile::create($data);
    }

    /**
     * Update a seller profile.
     */
    public function update(SellerProfile $profile, array $data): bool
    {
        return $profile->update($data);
    }

    /**
     * Get all pending seller applications.
     */
    public function getPendingApplications(int $perPage = 15): LengthAwarePaginator
    {
        return SellerProfile::with(['user'])
            ->pending()
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Get all approved sellers.
     */
    public function getApprovedSellers(int $perPage = 15): LengthAwarePaginator
    {
        return SellerProfile::with(['user'])
            ->approved()
            ->latest('approved_at')
            ->paginate($perPage);
    }

    /**
     * Get all suspended sellers.
     */
    public function getSuspendedSellers(int $perPage = 15): LengthAwarePaginator
    {
        return SellerProfile::with(['user', 'suspendedBy'])
            ->suspended()
            ->latest('suspended_at')
            ->paginate($perPage);
    }

    /**
     * Get all rejected sellers.
     */
    public function getRejectedSellers(int $perPage = 15): LengthAwarePaginator
    {
        return SellerProfile::with(['user', 'rejectedBy'])
            ->rejected()
            ->latest('rejected_at')
            ->paginate($perPage);
    }

    /**
     * Approve a seller application.
     */
    public function approve(SellerProfile $profile, int $approvedBy): bool
    {
        return $profile->update([
            'status' => 'approved',
            'approved_at' => now(),
            'approved_by' => $approvedBy,
            'rejection_reason' => null,
            'rejected_at' => null,
            'rejected_by' => null,
            'suspension_reason' => null,
            'suspended_at' => null,
            'suspended_by' => null,
        ]);
    }

    /**
     * Reject a seller application.
     */
    public function reject(SellerProfile $profile, string $reason): bool
    {
        return $profile->update([
            'status' => 'rejected',
            'rejection_reason' => $reason,
            'rejected_at' => now(),
            'rejected_by' => auth()->id(),
            'approved_at' => null,
            'approved_by' => null,
        ]);
    }

    /**
     * Suspend a seller.
     */
    public function suspend(SellerProfile $profile, string $reason): bool
    {
        return $profile->update([
            'status' => 'suspended',
            'suspension_reason' => $reason,
            'suspended_at' => now(),
            'suspended_by' => auth()->id(),
        ]);
    }

    /**
     * Get seller statistics.
     */
    public function getStatistics(): array
    {
        return [
            'total' => SellerProfile::count(),
            'pending' => SellerProfile::where('status', 'pending')->count(),
            'approved' => SellerProfile::where('status', 'approved')->count(),
            'rejected' => SellerProfile::where('status', 'rejected')->count(),
            'suspended' => SellerProfile::where('status', 'suspended')->count(),
        ];
    }

    /**
     * Count approved sellers/creators.
     */
    public function countApproved(): int
    {
        return SellerProfile::where('status', 'approved')->count();
    }

    /**
     * Get total creator earnings.
     */
    public function totalCreatorEarnings(): float
    {
        // Calculate from completed payouts
        return (float) \App\Modules\Vendor\Models\PayoutRecord::where('status', 'completed')->sum('amount');
    }
}
