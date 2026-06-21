<?php

namespace Tests\Unit\Services;

use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Services\ProductService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductServiceTest extends TestCase
{
    use RefreshDatabase;

    private ProductService $productService;
    private ProductRepositoryInterface $productRepository;

    protected function setUp(): void
    {
        parent::setUp();
        $this->productService = app(ProductService::class);
        $this->productRepository = app(ProductRepositoryInterface::class);
    }

    public function test_get_by_slug_returns_product(): void
    {
        // Arrange
        $product = Product::factory()->create(['slug' => 'test-product']);

        // Act
        $result = $this->productService->getBySlug('test-product');

        // Assert
        $this->assertNotNull($result);
        $this->assertEquals($product->id, $result->id);
    }

    public function test_get_by_slug_returns_null_for_nonexistent_slug(): void
    {
        // Act
        $result = $this->productService->getBySlug('nonexistent');

        // Assert
        $this->assertNull($result);
    }

    public function test_get_products_returns_paginated_results(): void
    {
        // Arrange
        Product::factory()->count(5)->create(['status' => 'published']);

        // Act
        $result = $this->productService->getProducts([], 10);

        // Assert
        $this->assertEquals(5, $result->total());
    }

    public function test_get_products_applies_filters(): void
    {
        // Arrange
        $product = Product::factory()->create([
            'price' => 50.00,
            'status' => 'published',
        ]);
        Product::factory()->create([
            'price' => 100.00,
            'status' => 'published',
        ]);

        // Act
        $result = $this->productService->getProducts([
            'min_price' => 40,
            'max_price' => 60,
        ], 10);

        // Assert
        $this->assertEquals(1, $result->total());
        $this->assertEquals($product->id, $result->items()[0]->id);
    }

    public function test_get_featured_products_returns_featured_only(): void
    {
        // Arrange
        Product::factory()->count(3)->create([
            'status' => 'published',
            'is_featured' => true,
        ]);
        Product::factory()->create([
            'status' => 'published',
            'is_featured' => false,
        ]);

        // Act
        $result = $this->productService->getFeaturedProducts(10);

        // Assert
        $this->assertCount(3, $result);
        foreach ($result as $product) {
            $this->assertTrue($product->is_featured);
        }
    }

    public function test_get_products_by_category_returns_category_products(): void
    {
        // Arrange
        $category = \App\Modules\Product\Models\Category::factory()->create();
        Product::factory()->count(2)->create([
            'category_id' => $category->id,
            'status' => 'published',
        ]);
        Product::factory()->create(['status' => 'published']);

        // Act
        $result = $this->productService->getProductsByCategory($category->id, 10);

        // Assert
        $this->assertCount(2, $result);
    }

    public function test_create_product_generates_slug_from_title(): void
    {
        // Arrange
        $user = \App\Modules\User\Models\User::factory()->create();
        $category = \App\Modules\Product\Models\Category::factory()->create();
        
        $data = [
            'seller_id' => $user->id,
            'category_id' => $category->id,
            'title' => 'My Awesome Product',
            'short_description' => 'Short desc',
            'long_description' => 'Long desc',
            'price' => 49.99,
            'main_image_url' => 'https://example.com/image.jpg',
        ];

        // Act
        $result = $this->productService->createProduct($data);

        // Assert
        $this->assertEquals('my-awesome-product', $result->slug);
    }

    public function test_create_product_ensures_unique_slug(): void
    {
        // Arrange
        Product::factory()->create(['slug' => 'duplicate-product']);
        
        $user = \App\Modules\User\Models\User::factory()->create();
        $category = \App\Modules\Product\Models\Category::factory()->create();
        
        $data = [
            'seller_id' => $user->id,
            'category_id' => $category->id,
            'title' => 'Duplicate Product',
            'short_description' => 'Short desc',
            'long_description' => 'Long desc',
            'price' => 49.99,
            'main_image_url' => 'https://example.com/image.jpg',
        ];

        // Act
        $result = $this->productService->createProduct($data);

        // Assert
        $this->assertEquals('duplicate-product-1', $result->slug);
    }

    public function test_create_product_sets_default_values(): void
    {
        // Arrange
        $user = \App\Modules\User\Models\User::factory()->create();
        $category = \App\Modules\Product\Models\Category::factory()->create();
        
        $data = [
            'seller_id' => $user->id,
            'category_id' => $category->id,
            'title' => 'Test Product',
            'short_description' => 'Short desc',
            'long_description' => 'Long desc',
            'price' => 49.99,
            'main_image_url' => 'https://example.com/image.jpg',
        ];

        // Act
        $result = $this->productService->createProduct($data);

        // Assert
        $this->assertEquals('draft', $result->status);
        $this->assertEquals('USD', $result->currency);
        $this->assertEquals('1.0.0', $result->version);
    }

    public function test_update_product_updates_slug_when_title_changes(): void
    {
        // Arrange
        $product = Product::factory()->create([
            'title' => 'Old Title',
            'slug' => 'old-title',
        ]);

        // Act
        $result = $this->productService->updateProduct($product, [
            'title' => 'New Title',
        ]);

        // Assert
        $this->assertTrue($result);
        $product->refresh();
        $this->assertEquals('new-title', $product->slug);
    }

    public function test_update_product_preserves_slug_when_title_unchanged(): void
    {
        // Arrange
        $product = Product::factory()->create([
            'title' => 'Test Product',
            'slug' => 'test-product',
            'price' => 49.99,
        ]);

        // Act
        $result = $this->productService->updateProduct($product, [
            'price' => 59.99,
        ]);

        // Assert
        $this->assertTrue($result);
        $product->refresh();
        $this->assertEquals('test-product', $product->slug);
    }

    public function test_delete_product_removes_product(): void
    {
        // Arrange
        $product = Product::factory()->create();
        $productId = $product->id;

        // Act
        $result = $this->productService->deleteProduct($product);

        // Assert
        $this->assertTrue($result);
        $this->assertDatabaseMissing('products', ['id' => $productId]);
    }

    public function test_publish_product_updates_status(): void
    {
        // Arrange
        $product = Product::factory()->create(['status' => 'draft']);

        // Act
        $result = $this->productService->publishProduct($product);

        // Assert
        $this->assertTrue($result);
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'status' => 'published',
        ]);
    }

    public function test_record_sale_increments_total_sales(): void
    {
        // Arrange
        $product = Product::factory()->create(['total_sales' => 10]);

        // Act
        $result = $this->productService->recordSale($product, 3);

        // Assert
        $this->assertTrue($result);
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'total_sales' => 13,
        ]);
    }

    public function test_update_rating_calculates_new_average(): void
    {
        // Arrange
        $product = Product::factory()->create([
            'average_rating' => 4.0,
            'rating_count' => 10,
        ]);

        // Act - Add a new 5-star rating
        $result = $this->productService->updateRating($product, 5.0);

        // Assert
        $this->assertTrue($result);
        $product->refresh();
        
        // (4.0 * 10 + 5.0) / 11 = 45 / 11 = 4.09
        $this->assertEquals(4.09, $product->average_rating);
        $this->assertEquals(11, $product->rating_count);
    }

    public function test_update_rating_handles_first_rating(): void
    {
        // Arrange
        $product = Product::factory()->create([
            'average_rating' => 0,
            'rating_count' => 0,
        ]);

        // Act
        $result = $this->productService->updateRating($product, 5.0);

        // Assert
        $this->assertTrue($result);
        $product->refresh();
        $this->assertEquals(5.0, $product->average_rating);
        $this->assertEquals(1, $product->rating_count);
    }
}
