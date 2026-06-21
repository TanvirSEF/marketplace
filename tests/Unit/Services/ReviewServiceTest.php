<?php

namespace Tests\Unit\Services;

use App\Modules\Product\Models\Product;
use App\Modules\Review\Models\Review;
use App\Modules\Review\Services\ReviewService;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReviewServiceTest extends TestCase
{
    use RefreshDatabase;

    private ReviewService $reviewService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->reviewService = app(ReviewService::class);
    }

    public function test_get_product_reviews_returns_paginated_reviews(): void
    {
        // Arrange
        $product = Product::factory()->create();
        Review::factory()->count(5)->create([
            'product_id' => $product->id,
        ]);

        // Act
        $result = $this->reviewService->getProductReviews($product->id, 10);

        // Assert
        $this->assertEquals(5, $result->total());
    }

    public function test_get_product_reviews_collection_returns_collection(): void
    {
        // Arrange
        $product = Product::factory()->create();
        Review::factory()->count(5)->create([
            'product_id' => $product->id,
        ]);

        // Act
        $result = $this->reviewService->getProductReviewsCollection($product->id);

        // Assert
        $this->assertCount(5, $result);
    }

    public function test_get_product_reviews_collection_respects_limit(): void
    {
        // Arrange
        $product = Product::factory()->create();
        Review::factory()->count(10)->create([
            'product_id' => $product->id,
        ]);

        // Act
        $result = $this->reviewService->getProductReviewsCollection($product->id, 5);

        // Assert
        $this->assertCount(5, $result);
    }

    public function test_get_product_review_stats_calculates_average_and_count(): void
    {
        // Arrange
        $product = Product::factory()->create();
        $user = User::factory()->create();
        
        Review::factory()->create([
            'product_id' => $product->id,
            'user_id' => $user->id,
            'rating' => 5,
        ]);
        Review::factory()->create([
            'product_id' => $product->id,
            'user_id' => User::factory()->create()->id,
            'rating' => 3,
        ]);

        // Act
        $result = $this->reviewService->getProductReviewStats($product->id);

        // Assert
        $this->assertEquals(4.0, $result['average_rating']);
        $this->assertEquals(2, $result['rating_count']);
        $this->assertArrayHasKey('distribution', $result);
    }

    public function test_get_product_review_stats_returns_zero_for_no_reviews(): void
    {
        // Arrange
        $product = Product::factory()->create();

        // Act
        $result = $this->reviewService->getProductReviewStats($product->id);

        // Assert
        $this->assertEquals(0, $result['average_rating']);
        $this->assertEquals(0, $result['rating_count']);
    }

    public function test_can_user_review_returns_true_for_new_reviewer(): void
    {
        // Arrange
        $product = Product::factory()->create();
        $user = User::factory()->create();

        // Act
        $result = $this->reviewService->canUserReview($product->id, $user->id);

        // Assert
        $this->assertTrue($result);
    }

    public function test_can_user_review_returns_false_for_existing_reviewer(): void
    {
        // Arrange
        $product = Product::factory()->create();
        $user = User::factory()->create();
        
        Review::factory()->create([
            'product_id' => $product->id,
            'user_id' => $user->id,
        ]);

        // Act
        $result = $this->reviewService->canUserReview($product->id, $user->id);

        // Assert
        $this->assertFalse($result);
    }

    public function test_create_review_creates_new_review(): void
    {
        // Arrange
        $product = Product::factory()->create([
            'average_rating' => 0,
            'rating_count' => 0,
        ]);
        $user = User::factory()->create();
        
        $data = [
            'product_id' => $product->id,
            'user_id' => $user->id,
            'rating' => 5,
            'title' => 'Great Product',
            'body' => 'Really enjoyed this product!',
        ];

        // Act
        $result = $this->reviewService->createReview($data);

        // Assert
        $this->assertNotNull($result);
        $this->assertEquals(5, $result->rating);
        $this->assertDatabaseHas('reviews', [
            'product_id' => $product->id,
            'user_id' => $user->id,
        ]);
    }

    public function test_create_review_updates_product_rating(): void
    {
        // Arrange
        $product = Product::factory()->create([
            'average_rating' => 0,
            'rating_count' => 0,
        ]);
        
        // Create 2 existing reviews to simulate the product having a 4.0 average
        Review::factory()->create([
            'product_id' => $product->id,
            'rating' => 4,
        ]);
        Review::factory()->create([
            'product_id' => $product->id,
            'rating' => 4,
        ]);
        
        $user = User::factory()->create();
        
        $data = [
            'product_id' => $product->id,
            'user_id' => $user->id,
            'rating' => 5,
            'title' => 'Excellent',
            'body' => 'Perfect!',
        ];

        // Act
        $this->reviewService->createReview($data);

        // Assert
        $product->refresh();
        // (4 + 4 + 5) / 3 = 4.33
        $this->assertGreaterThan(4.0, $product->average_rating);
        $this->assertEquals(3, $product->rating_count);
    }

    public function test_update_review_updates_review_data(): void
    {
        // Arrange
        $product = Product::factory()->create();
        $user = User::factory()->create();
        $review = Review::factory()->create([
            'product_id' => $product->id,
            'user_id' => $user->id,
            'title' => 'Old Title',
        ]);

        // Act
        $result = $this->reviewService->updateReview($review, [
            'title' => 'New Title',
        ]);

        // Assert
        $this->assertTrue($result);
        $this->assertDatabaseHas('reviews', [
            'id' => $review->id,
            'title' => 'New Title',
        ]);
    }

    public function test_delete_review_removes_review(): void
    {
        // Arrange
        $product = Product::factory()->create();
        $user = User::factory()->create();
        $review = Review::factory()->create([
            'product_id' => $product->id,
            'user_id' => $user->id,
        ]);
        $reviewId = $review->id;

        // Act
        $result = $this->reviewService->deleteReview($review);

        // Assert
        $this->assertTrue($result);
        $this->assertDatabaseMissing('reviews', ['id' => $reviewId]);
    }
}
