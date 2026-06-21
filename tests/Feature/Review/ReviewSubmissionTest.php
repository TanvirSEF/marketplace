<?php

namespace Tests\Feature\Review;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\Review\Models\Review;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReviewSubmissionTest extends TestCase
{
    use RefreshDatabase;

    protected User $buyer;
    protected User $seller;
    protected Product $product;
    protected Order $order;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seller = User::factory()->create();
        $this->buyer = User::factory()->create();
        $this->product = Product::factory()->create([
            'seller_id' => $this->seller->id,
        ]);
    }

    protected function createCompletedOrder(): void
    {
        $this->order = Order::factory()->create([
            'user_id' => $this->buyer->id,
            'status' => 'completed',
        ]);

        OrderItem::factory()->create([
            'order_id' => $this->order->id,
            'product_id' => $this->product->id,
        ]);
    }

    public function test_buyer_can_submit_review_for_purchased_product(): void
    {
        $this->createCompletedOrder();

        $data = [
            'rating' => 5,
            'title' => 'Great product!',
            'body' => 'This is an excellent product that exceeded my expectations.',
        ];

        $response = $this->actingAs($this->buyer)
            ->postJson("/api/products/{$this->product->id}/reviews", $data);

        $response->assertCreated();
        $response->assertJson([
            'success' => true,
            'message' => 'Review submitted successfully',
        ]);

        $this->assertDatabaseHas('reviews', [
            'product_id' => $this->product->id,
            'user_id' => $this->buyer->id,
            'rating' => 5,
            'title' => 'Great product!',
            'is_verified_purchase' => true,
        ]);
    }

    public function test_review_requires_authentication(): void
    {
        $data = [
            'rating' => 5,
            'title' => 'Great product!',
        ];

        $response = $this->postJson("/api/products/{$this->product->id}/reviews", $data);

        $response->assertUnauthorized();
    }

    public function test_review_requires_purchase(): void
    {
        // No completed order for this user
        $data = [
            'rating' => 5,
            'title' => 'Great product!',
        ];

        $response = $this->actingAs($this->buyer)
            ->postJson("/api/products/{$this->product->id}/reviews", $data);

        $response->assertStatus(422);
        $response->assertJson([
            'success' => false,
            'message' => 'You must purchase this product before leaving a review',
        ]);
    }

    public function test_cannot_submit_duplicate_review(): void
    {
        $this->createCompletedOrder();

        // Create first review
        Review::factory()->create([
            'product_id' => $this->product->id,
            'user_id' => $this->buyer->id,
            'rating' => 4,
        ]);

        // Try to create second review
        $data = [
            'rating' => 5,
            'title' => 'Another review',
        ];

        $response = $this->actingAs($this->buyer)
            ->postJson("/api/products/{$this->product->id}/reviews", $data);

        $response->assertStatus(422);
        $response->assertJson([
            'success' => false,
            'message' => 'You have already reviewed this product',
        ]);
    }

    public function test_review_validates_rating_range(): void
    {
        $this->createCompletedOrder();

        // Test rating too low
        $response = $this->actingAs($this->buyer)
            ->postJson("/api/products/{$this->product->id}/reviews", [
                'rating' => 0,
            ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['rating']);

        // Test rating too high
        $response = $this->actingAs($this->buyer)
            ->postJson("/api/products/{$this->product->id}/reviews", [
                'rating' => 6,
            ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['rating']);
    }

    public function test_review_validates_title_length(): void
    {
        $this->createCompletedOrder();

        $data = [
            'rating' => 5,
            'title' => str_repeat('a', 101), // 101 characters
        ];

        $response = $this->actingAs($this->buyer)
            ->postJson("/api/products/{$this->product->id}/reviews", $data);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['title']);
    }

    public function test_review_validates_body_length(): void
    {
        $this->createCompletedOrder();

        $data = [
            'rating' => 5,
            'body' => str_repeat('a', 2001), // 2001 characters
        ];

        $response = $this->actingAs($this->buyer)
            ->postJson("/api/products/{$this->product->id}/reviews", $data);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['body']);
    }

    public function test_review_can_be_submitted_with_rating_only(): void
    {
        $this->createCompletedOrder();

        $data = [
            'rating' => 5,
        ];

        $response = $this->actingAs($this->buyer)
            ->postJson("/api/products/{$this->product->id}/reviews", $data);

        $response->assertCreated();
        $this->assertDatabaseHas('reviews', [
            'product_id' => $this->product->id,
            'user_id' => $this->buyer->id,
            'rating' => 5,
            'title' => null,
            'body' => null,
        ]);
    }

    public function test_pending_order_does_not_allow_review(): void
    {
        $order = Order::factory()->create([
            'user_id' => $this->buyer->id,
            'status' => 'pending',
        ]);

        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $this->product->id,
        ]);

        $data = [
            'rating' => 5,
        ];

        $response = $this->actingAs($this->buyer)
            ->postJson("/api/products/{$this->product->id}/reviews", $data);

        $response->assertStatus(422);
        $response->assertJson([
            'success' => false,
            'message' => 'You must purchase this product before leaving a review',
        ]);
    }

    public function test_product_show_page_indicates_user_purchased_status(): void
    {
        $this->createCompletedOrder();

        $response = $this->actingAs($this->buyer)
            ->get("/products/{$this->product->slug}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => 
            $page->component('products/show')
                ->where('userHasPurchased', true)
                ->where('userHasReviewed', false)
        );
    }

    public function test_product_show_page_indicates_user_reviewed_status(): void
    {
        $this->createCompletedOrder();

        Review::factory()->create([
            'product_id' => $this->product->id,
            'user_id' => $this->buyer->id,
        ]);

        $response = $this->actingAs($this->buyer)
            ->get("/products/{$this->product->slug}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => 
            $page->component('products/show')
                ->where('userHasPurchased', true)
                ->where('userHasReviewed', true)
        );
    }

    public function test_unauthenticated_user_sees_false_for_purchase_status(): void
    {
        $response = $this->get("/products/{$this->product->slug}");

        $response->assertOk();
        $response->assertInertia(fn ($page) => 
            $page->component('products/show')
                ->where('userHasPurchased', false)
                ->where('userHasReviewed', false)
        );
    }
}
