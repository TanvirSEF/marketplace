<?php

namespace App\Modules\Review\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Review\Http\Requests\StoreReviewRequest;
use App\Modules\Review\Services\ReviewService;
use Illuminate\Http\JsonResponse;

class ReviewController extends Controller
{
    public function __construct(
        private readonly ReviewService $reviewService
    ) {}

    /**
     * Get reviews for a product.
     */
    public function index(int $productId): JsonResponse
    {
        $reviews = $this->reviewService->getProductReviews($productId, request('per_page', 10));

        return response()->json($reviews);
    }

    /**
     * Get review statistics for a product.
     */
    public function stats(int $productId): JsonResponse
    {
        $stats = $this->reviewService->getProductReviewStats($productId);

        return response()->json($stats);
    }

    /**
     * Get featured reviews for a product.
     */
    public function featured(int $productId): JsonResponse
    {
        $reviews = $this->reviewService->getFeaturedReviews($productId, request('limit', 5));

        return response()->json($reviews);
    }

    /**
     * Store a new review for a product.
     */
    public function store(StoreReviewRequest $request, int $productId): JsonResponse
    {
        try {
            /** @var int|null $userId */
            $userId = auth()->id();
            
            if ($userId === null) {
                abort(401);
            }
            
            $review = $this->reviewService->submitReview(
                $productId,
                $userId,
                $request->validated()
            );

            return response()->json([
                'success' => true,
                'message' => 'Review submitted successfully',
                'data' => $review->load('user'),
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
