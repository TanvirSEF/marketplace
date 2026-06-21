<?php

namespace App\Modules\Vendor\Services;

use App\Modules\Vendor\Contracts\VendorRepositoryInterface;
use App\Modules\Vendor\Models\SellerProfile;
use App\Modules\User\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class VendorService
{
    public function __construct(
        private readonly VendorRepositoryInterface $vendorRepository
    ) {}

    /**
     * Get seller profile for a user.
     */
    public function getSellerProfile(int $userId): ?SellerProfile
    {
        return $this->vendorRepository->findByUserId($userId);
    }

    /**
     * Check if user has a seller profile.
     */
    public function hasSellerProfile(int $userId): bool
    {
        return $this->vendorRepository->findByUserId($userId) !== null;
    }

    /**
     * Check if user is an approved seller.
     */
    public function isApprovedSeller(int $userId): bool
    {
        $profile = $this->vendorRepository->findByUserId($userId);
        return $profile && $profile->isApproved();
    }

    /**
     * Submit a seller application.
     */
    public function submitApplication(User $user, array $data): SellerProfile
    {
        // Check if user already has a seller profile
        if ($this->hasSellerProfile($user->id)) {
            throw new \Exception('You have already submitted a seller application.');
        }

        return DB::transaction(function () use ($user, $data) {
            // Create seller profile
            $profile = $this->vendorRepository->create([
                'user_id' => $user->id,
                'display_name' => $data['display_name'] ?? $user->name,
                'company_name' => $data['company_name'] ?? null,
                'country' => $data['country'],
                'bio' => $data['bio'] ?? null,
                'website' => $data['website'] ?? null,
                'payout_info' => $data['payout_info'] ?? null,
                'status' => 'pending',
            ]);

            // TODO: Send notification to admins about new application
            // TODO: Send confirmation email to applicant

            return $profile;
        });
    }

    /**
     * Update seller profile.
     */
    public function updateProfile(SellerProfile $profile, array $data): bool
    {
        // Only allow updating certain fields
        $allowedFields = [
            'display_name',
            'company_name',
            'bio',
            'website',
            'payout_info',
        ];

        $updateData = array_intersect_key($data, array_flip($allowedFields));

        return $this->vendorRepository->update($profile, $updateData);
    }

    /**
     * Approve a seller application (admin only).
     */
    public function approveApplication(SellerProfile $profile, User $admin): bool
    {
        if (!$profile->isPending() && !$profile->isSuspended() && !$profile->isRejected()) {
            throw new \Exception('Only pending, suspended, or rejected applications can be approved.');
        }

        $success = $this->vendorRepository->approve($profile, $admin->id);

        if ($success) {
            // TODO: Assign seller role to user
            // TODO: Send approval email to seller
        }

        return $success;
    }

    /**
     * Reject a seller application (admin only).
     */
    public function rejectApplication(SellerProfile $profile, string $reason): bool
    {
        if (!$profile->isPending()) {
            throw new \Exception('Only pending applications can be rejected.');
        }

        $success = $this->vendorRepository->reject($profile, $reason);

        if ($success) {
            // TODO: Send rejection email with reason
        }

        return $success;
    }

    /**
     * Suspend a seller (admin only).
     */
    public function suspendSeller(SellerProfile $profile, string $reason): bool
    {
        if (!$profile->isApproved()) {
            throw new \Exception('Only approved sellers can be suspended.');
        }

        $success = $this->vendorRepository->suspend($profile, $reason);

        if ($success) {
            // TODO: Disable all seller's products
            // TODO: Send suspension email
        }

        return $success;
    }

    /**
     * Get pending applications (admin only).
     */
    public function getPendingApplications(int $perPage = 15): LengthAwarePaginator
    {
        return $this->vendorRepository->getPendingApplications($perPage);
    }

    /**
     * Get approved sellers.
     */
    public function getApprovedSellers(int $perPage = 15): LengthAwarePaginator
    {
        return $this->vendorRepository->getApprovedSellers($perPage);
    }

    /**
     * Get suspended sellers.
     */
    public function getSuspendedSellers(int $perPage = 15): LengthAwarePaginator
    {
        return $this->vendorRepository->getSuspendedSellers($perPage);
    }

    /**
     * Get rejected sellers.
     */
    public function getRejectedSellers(int $perPage = 15): LengthAwarePaginator
    {
        return $this->vendorRepository->getRejectedSellers($perPage);
    }

    /**
     * Get seller statistics.
     */
    public function getStatistics(): array
    {
        return $this->vendorRepository->getStatistics();
    }

    /**
     * Get seller profile by ID.
     */
    public function getSellerProfileById(int $id): ?SellerProfile
    {
        return $this->vendorRepository->find($id);
    }

    /**
     * Get seller's public products.
     */
    public function getSellerProducts(SellerProfile $profile): array
    {
        return DB::table('products')
            ->where('seller_id', $profile->user_id)
            ->where('status', 'published')
            ->select([
                'id',
                'slug',
                'title',
                'short_description',
                'price',
                'currency',
                'main_image_url',
                'average_rating',
                'rating_count',
                'total_sales',
            ])
            ->orderBy('created_at', 'desc')
            ->limit(12)
            ->get()
            ->map(fn ($product) => [
                'id' => $product->id,
                'slug' => $product->slug,
                'title' => $product->title,
                'short_description' => $product->short_description,
                'price' => (float) $product->price,
                'currency' => $product->currency,
                'main_image_url' => $product->main_image_url,
                'average_rating' => (float) $product->average_rating,
                'rating_count' => $product->rating_count,
                'total_sales' => $product->total_sales,
            ])
            ->all();
    }

    /**
     * Get seller dashboard metrics.
     */
    public function getDashboardMetrics(SellerProfile $profile): array
    {
        // Get products count
        $productsCount = DB::table('products')
            ->where('seller_id', $profile->user_id)
            ->count();

        // Get total sales and revenue (including commission breakdown)
        $salesData = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('order_items.seller_id', $profile->user_id)
            ->where('orders.status', 'completed')
            ->selectRaw('
                COUNT(DISTINCT order_items.order_id) as total_orders,
                SUM(order_items.quantity) as total_sales,
                SUM(order_items.subtotal) as gross_revenue,
                SUM(order_items.platform_fee) as total_platform_fees,
                SUM(order_items.seller_earnings) as net_revenue
            ')
            ->first();

        // Get recent orders (last 30 days)
        $recentSales = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('order_items.seller_id', $profile->user_id)
            ->where('orders.status', 'completed')
            ->where('orders.created_at', '>=', now()->subDays(30))
            ->count();

        // Get commission percentage for display
        $commissionPercentage = config('marketplace.commission.percentage', 30);

        return [
            'products_count' => $productsCount,
            'total_orders' => $salesData->total_orders ?? 0,
            'total_sales' => $salesData->total_sales ?? 0,
            'gross_revenue' => round($salesData->gross_revenue ?? 0, 2),
            'platform_fees' => round($salesData->total_platform_fees ?? 0, 2),
            'net_revenue' => round($salesData->net_revenue ?? 0, 2),
            'commission_percentage' => $commissionPercentage,
            'recent_sales_30d' => $recentSales,
            'profile_status' => $profile->status,
            'member_since' => $profile->created_at->toIso8601String(),
        ];
    }
}
