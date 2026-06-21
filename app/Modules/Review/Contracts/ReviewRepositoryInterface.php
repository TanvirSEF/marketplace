<?php

namespace App\Modules\Review\Contracts;

use App\Modules\Review\Models\Review;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface ReviewRepositoryInterface
{
    /**
     * Find a review by ID.
     */
    public function find(int $id): ?Review;

    /**
     * Get reviews for a product with pagination.
     */
    public function getByProduct(int $productId, int $perPage = 10): LengthAwarePaginator;

    /**
     * Get reviews for a product without pagination.
     */
    public function getByProductCollection(int $productId, ?int $limit = null): Collection;

    /**
     * Get featured reviews for a product.
     */
    public function getFeaturedByProduct(int $productId, int $limit = 5): Collection;

    /**
     * Get verified purchase reviews for a product.
     */
    public function getVerifiedByProduct(int $productId, ?int $limit = null): Collection;

    /**
     * Get reviews by a user.
     */
    public function getByUser(int $userId, int $perPage = 10): LengthAwarePaginator;

    /**
     * Create a new review.
     */
    public function create(array $data): Review;

    /**
     * Update a review.
     */
    public function update(Review $review, array $data): bool;

    /**
     * Delete a review.
     */
    public function delete(Review $review): bool;

    /**
     * Check if user has reviewed a product.
     */
    public function hasUserReviewed(int $productId, int $userId): bool;

    /**
     * Get average rating for a product.
     */
    public function getAverageRating(int $productId): float;

    /**
     * Get rating count for a product.
     */
    public function getRatingCount(int $productId): int;

    /**
     * Get rating distribution for a product.
     */
    public function getRatingDistribution(int $productId): array;
}
