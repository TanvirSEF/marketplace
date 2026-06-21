<?php

namespace App\Modules\Review\Repositories;

use App\Modules\Review\Contracts\ReviewRepositoryInterface;
use App\Modules\Review\Models\Review;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class ReviewRepository implements ReviewRepositoryInterface
{
    /**
     * Find a review by ID.
     */
    public function find(int $id): ?Review
    {
        return Review::with(['user', 'product'])->find($id);
    }

    /**
     * Get reviews for a product with pagination.
     */
    public function getByProduct(int $productId, int $perPage = 10): LengthAwarePaginator
    {
        return Review::with(['user'])
            ->where('product_id', $productId)
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Get reviews for a product without pagination.
     */
    public function getByProductCollection(int $productId, ?int $limit = null): Collection
    {
        $query = Review::with(['user'])
            ->where('product_id', $productId)
            ->latest();

        if ($limit) {
            $query->limit($limit);
        }

        return $query->get();
    }

    /**
     * Get featured reviews for a product.
     */
    public function getFeaturedByProduct(int $productId, int $limit = 5): Collection
    {
        return Review::with(['user'])
            ->where('product_id', $productId)
            ->featured()
            ->latest()
            ->limit($limit)
            ->get();
    }

    /**
     * Get verified purchase reviews for a product.
     */
    public function getVerifiedByProduct(int $productId, ?int $limit = null): Collection
    {
        $query = Review::with(['user'])
            ->where('product_id', $productId)
            ->verifiedPurchases()
            ->latest();

        if ($limit) {
            $query->limit($limit);
        }

        return $query->get();
    }

    /**
     * Get reviews by a user.
     */
    public function getByUser(int $userId, int $perPage = 10): LengthAwarePaginator
    {
        return Review::with(['product'])
            ->where('user_id', $userId)
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Create a new review.
     */
    public function create(array $data): Review
    {
        return Review::create($data);
    }

    /**
     * Update a review.
     */
    public function update(Review $review, array $data): bool
    {
        return $review->update($data);
    }

    /**
     * Delete a review.
     */
    public function delete(Review $review): bool
    {
        return $review->delete();
    }

    /**
     * Check if user has reviewed a product.
     */
    public function hasUserReviewed(int $productId, int $userId): bool
    {
        return Review::where('product_id', $productId)
            ->where('user_id', $userId)
            ->exists();
    }

    /**
     * Get average rating for a product.
     */
    public function getAverageRating(int $productId): float
    {
        return Review::where('product_id', $productId)
            ->avg('rating') ?? 0.0;
    }

    /**
     * Get rating count for a product.
     */
    public function getRatingCount(int $productId): int
    {
        return Review::where('product_id', $productId)->count();
    }

    /**
     * Get rating distribution for a product.
     * Returns array with keys 1-5 and count for each rating.
     */
    public function getRatingDistribution(int $productId): array
    {
        $distribution = Review::where('product_id', $productId)
            ->select('rating', DB::raw('count(*) as count'))
            ->groupBy('rating')
            ->pluck('count', 'rating')
            ->toArray();

        // Ensure all ratings 1-5 are present
        $result = [];
        for ($i = 1; $i <= 5; $i++) {
            $result[$i] = $distribution[$i] ?? 0;
        }

        return $result;
    }
}
