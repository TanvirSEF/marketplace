<?php

namespace App\Modules\Vendor\Contracts;

use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface VendorRepositoryInterface
{
    /**
     * Find a seller profile by ID.
     */
    public function find(int $id): ?SellerProfile;

    /**
     * Find a seller profile by user ID.
     */
    public function findByUserId(int $userId): ?SellerProfile;

    /**
     * Create a new seller profile.
     */
    public function create(array $data): SellerProfile;

    /**
     * Update a seller profile.
     */
    public function update(SellerProfile $profile, array $data): bool;

    /**
     * Get all pending seller applications.
     */
    public function getPendingApplications(int $perPage = 15): LengthAwarePaginator;

    /**
     * Get all approved sellers.
     */
    public function getApprovedSellers(int $perPage = 15): LengthAwarePaginator;

    /**
     * Get all suspended sellers.
     */
    public function getSuspendedSellers(int $perPage = 15): LengthAwarePaginator;

    /**
     * Get all rejected sellers.
     */
    public function getRejectedSellers(int $perPage = 15): LengthAwarePaginator;

    /**
     * Approve a seller application.
     */
    public function approve(SellerProfile $profile, int $approvedBy): bool;

    /**
     * Reject a seller application.
     */
    public function reject(SellerProfile $profile, string $reason): bool;

    /**
     * Suspend a seller.
     */
    public function suspend(SellerProfile $profile, string $reason): bool;

    /**
     * Get seller statistics.
     */
    public function getStatistics(): array;

    /**
     * Count approved sellers/creators.
     */
    public function countApproved(): int;

    /**
     * Get total creator earnings.
     */
    public function totalCreatorEarnings(): float;
}
