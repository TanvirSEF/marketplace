<?php

namespace App\Modules\Review\Services;

use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\Review\Contracts\ReviewRepositoryInterface;
use App\Modules\Review\Models\Review;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class ReviewService
{
    public function __construct(
        private readonly ReviewRepositoryInterface $reviewRepository,
        private readonly ProductRepositoryInterface $productRepository,
        private readonly OrderRepositoryInterface $orderRepository
    ) {}

    /**
     * Get reviews for a product with pagination.
     */
    public function getProductReviews(int $productId, int $perPage = 10): LengthAwarePaginator
    {
        return $this->reviewRepository->getByProduct($productId, $perPage);
    }

    /**
     * Get reviews for a product without pagination.
     */
    public function getProductReviewsCollection(int $productId, ?int $limit = null): Collection
    {
        return $this->reviewRepository->getByProductCollection($productId, $limit);
    }

    /**
     * Get featured reviews for a product.
     */
    public function getFeaturedReviews(int $productId, int $limit = 5): Collection
    {
        return $this->reviewRepository->getFeaturedByProduct($productId, $limit);
    }

    /**
     * Get verified purchase reviews for a product.
     */
    public function getVerifiedReviews(int $productId, ?int $limit = null): Collection
    {
        return $this->reviewRepository->getVerifiedByProduct($productId, $limit);
    }

    /**
     * Get review statistics for a product.
     */
    public function getProductReviewStats(int $productId): array
    {
        $averageRating = $this->reviewRepository->getAverageRating($productId);
        $ratingCount = $this->reviewRepository->getRatingCount($productId);
        $distribution = $this->reviewRepository->getRatingDistribution($productId);

        return [
            'average_rating' => round($averageRating, 2),
            'rating_count' => $ratingCount,
            'distribution' => $distribution,
        ];
    }

    /**
     * Create a review (Phase 2 - for now just structure).
     */
    public function createReview(array $data): Review
    {
        $review = $this->reviewRepository->create($data);

        // Update product rating
        $this->updateProductRating($review->product_id);

        return $review;
    }

    /**
     * Update a review (Phase 2 - for now just structure).
     */
    public function updateReview(Review $review, array $data): bool
    {
        $updated = $this->reviewRepository->update($review, $data);

        if ($updated && isset($data['rating'])) {
            $this->updateProductRating($review->product_id);
        }

        return $updated;
    }

    /**
     * Delete a review (Phase 2 - for now just structure).
     */
    public function deleteReview(Review $review): bool
    {
        $productId = $review->product_id;
        $deleted = $this->reviewRepository->delete($review);

        if ($deleted) {
            $this->updateProductRating($productId);
        }

        return $deleted;
    }

    /**
     * Check if user can review a product.
     */
    public function canUserReview(int $productId, int $userId): bool
    {
        // User can only review once per product
        return !$this->reviewRepository->hasUserReviewed($productId, $userId);
    }

    /**
     * Check if user has purchased a product.
     */
    public function hasUserPurchased(int $productId, int $userId): bool
    {
        return $this->orderRepository->hasUserPurchasedProduct($userId, $productId);
    }

    /**
     * Submit a review with purchase verification.
     */
    public function submitReview(int $productId, int $userId, array $data): Review
    {
        // Verify user purchased the product
        if (!$this->hasUserPurchased($productId, $userId)) {
            throw new \Exception('You must purchase this product before leaving a review');
        }

        // Check if user already reviewed
        if (!$this->canUserReview($productId, $userId)) {
            throw new \Exception('You have already reviewed this product');
        }

        // Create review with verified purchase flag
        $reviewData = array_merge($data, [
            'product_id' => $productId,
            'user_id' => $userId,
            'is_verified_purchase' => true,
        ]);

        return $this->createReview($reviewData);
    }

    /**
     * Update product rating based on reviews.
     */
    private function updateProductRating(int $productId): void
    {
        $product = $this->productRepository->find($productId);

        if (!$product) {
            return;
        }

        $averageRating = $this->reviewRepository->getAverageRating($productId);
        $ratingCount = $this->reviewRepository->getRatingCount($productId);

        $this->productRepository->update($product, [
            'average_rating' => round($averageRating, 2),
            'rating_count' => $ratingCount,
        ]);
    }
}
