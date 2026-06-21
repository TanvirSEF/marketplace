<?php

namespace App\Modules\Core\Services;

use App\Modules\Core\Contracts\AboutServiceInterface;
use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\User\Contracts\UserRepositoryInterface;
use App\Modules\Vendor\Contracts\VendorRepositoryInterface;
use Illuminate\Support\Facades\Cache;

class AboutService implements AboutServiceInterface
{
    public function __construct(
        private ProductRepositoryInterface $productRepository,
        private UserRepositoryInterface $userRepository,
        private VendorRepositoryInterface $vendorRepository
    ) {}

    /**
     * Get platform statistics for the about page.
     *
     * @return array{
     *     products: int,
     *     creators: int,
     *     customers: int,
     *     countries: int,
     *     totalEarnings: string,
     *     itemsSold: int
     * }
     */
    public function getPlatformStats(): array
    {
        // Cache the stats for 1 hour to avoid repeated database queries
        return Cache::remember('platform_stats', 3600, function () {
            // Get product count (approved products only)
            $productsCount = $this->productRepository->countApproved();

            // Get seller/creator count (approved sellers only)
            $creatorsCount = $this->vendorRepository->countApproved();

            // Get customer count (users who have made at least one purchase)
            $customersCount = $this->userRepository->countCustomers();

            // Get total items sold
            $itemsSold = $this->productRepository->totalItemsSold();

            // Get total creator earnings
            $totalEarnings = $this->vendorRepository->totalCreatorEarnings();

            return [
                'products' => $productsCount,
                'creators' => $creatorsCount,
                'customers' => $customersCount,
                'countries' => 180, // This can be calculated from user addresses if available
                'totalEarnings' => $this->formatEarnings($totalEarnings),
                'itemsSold' => $itemsSold,
            ];
        });
    }

    /**
     * Format earnings to a readable string.
     */
    private function formatEarnings(float $earnings): string
    {
        if ($earnings >= 1000000000) {
            return '$'.number_format($earnings / 1000000000, 2).'B';
        }

        if ($earnings >= 1000000) {
            return '$'.number_format($earnings / 1000000, 2).'M';
        }

        if ($earnings >= 1000) {
            return '$'.number_format($earnings / 1000, 2).'K';
        }

        return '$'.number_format($earnings, 2);
    }
}
