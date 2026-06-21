<?php

namespace Tests\Unit\Repositories;

use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\Product\Models\Category;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductRepositoryTest extends TestCase
{
    use RefreshDatabase;

    private ProductRepositoryInterface $productRepository;

    protected function setUp(): void
    {
        parent::setUp();
        $this->productRepository = app(ProductRepositoryInterface::class);
    }

    public function test_find_returns_product_by_id(): void
    {
        // Arrange
        $product = Product::factory()->create();

        // Act
        $result = $this->productRepository->find($product->id);

        // Assert
        $this->assertNotNull($result);
        $this->assertEquals($product->id, $result->id);
        $this->assertTrue($result->relationLoaded('seller'));
        $this->assertTrue($result->relationLoaded('category'));
    }

    public function test_find_returns_null_for_nonexistent_id(): void
    {
        // Act
        $result = $this->productRepository->find(99999);

        // Assert
        $this->assertNull($result);
    }

    public function test_find_by_slug_returns_product(): void
    {
        // Arrange
        $product = Product::factory()->create(['slug' => 'test-product']);

        // Act
        $result = $this->productRepository->findBySlug('test-product');

        // Assert
        $this->assertNotNull($result);
        $this->assertEquals($product->id, $result->id);
        $this->assertEquals('test-product', $result->slug);
        $this->assertTrue($result->relationLoaded('seller'));
        $this->assertTrue($result->relationLoaded('category'));
        $this->assertTrue($result->relationLoaded('files'));
    }

    public function test_find_by_slug_returns_null_for_nonexistent_slug(): void
    {
        // Act
        $result = $this->productRepository->findBySlug('nonexistent-slug');

        // Assert
        $this->assertNull($result);
    }

    public function test_paginate_returns_published_products_only(): void
    {
        // Arrange
        Product::factory()->count(3)->create(['status' => 'published']);
        Product::factory()->count(2)->create(['status' => 'draft']);

        // Act
        $result = $this->productRepository->paginate([], 10);

        // Assert
        $this->assertEquals(3, $result->total());
        foreach ($result->items() as $product) {
            $this->assertEquals('published', $product->status);
        }
    }

    public function test_paginate_filters_by_category(): void
    {
        // Arrange
        $category1 = Category::factory()->create();
        $category2 = Category::factory()->create();
        
        Product::factory()->count(2)->create([
            'category_id' => $category1->id,
            'status' => 'published',
        ]);
        Product::factory()->create([
            'category_id' => $category2->id,
            'status' => 'published',
        ]);

        // Act
        $result = $this->productRepository->paginate([
            'category_ids' => [$category1->id],
        ], 10);

        // Assert
        $this->assertEquals(2, $result->total());
        foreach ($result->items() as $product) {
            $this->assertEquals($category1->id, $product->category_id);
        }
    }

    public function test_paginate_filters_by_price_range(): void
    {
        // Arrange
        Product::factory()->create([
            'price' => 10.00,
            'status' => 'published',
        ]);
        Product::factory()->create([
            'price' => 50.00,
            'status' => 'published',
        ]);
        Product::factory()->create([
            'price' => 100.00,
            'status' => 'published',
        ]);

        // Act
        $result = $this->productRepository->paginate([
            'min_price' => 20,
            'max_price' => 80,
        ], 10);

        // Assert
        $this->assertEquals(1, $result->total());
        $this->assertEquals(50.00, $result->items()[0]->price);
    }

    public function test_paginate_filters_by_minimum_rating(): void
    {
        // Arrange
        Product::factory()->create([
            'average_rating' => 3.5,
            'status' => 'published',
        ]);
        Product::factory()->create([
            'average_rating' => 4.5,
            'status' => 'published',
        ]);
        Product::factory()->create([
            'average_rating' => 4.8,
            'status' => 'published',
        ]);

        // Act
        $result = $this->productRepository->paginate([
            'min_rating' => 4.0,
        ], 10);

        // Assert
        $this->assertEquals(2, $result->total());
        foreach ($result->items() as $product) {
            $this->assertGreaterThanOrEqual(4.0, $product->average_rating);
        }
    }

    public function test_paginate_filters_by_tags(): void
    {
        // Arrange
        Product::factory()->create([
            'tech_stack' => ['PHP', 'Laravel'],
            'status' => 'published',
        ]);
        Product::factory()->create([
            'tech_stack' => ['JavaScript', 'React'],
            'status' => 'published',
        ]);

        // Act
        $result = $this->productRepository->paginate([
            'tags' => ['Laravel'],
        ], 10);

        // Assert
        $this->assertEquals(1, $result->total());
        $this->assertContains('Laravel', $result->items()[0]->tech_stack);
    }

    public function test_paginate_sorts_by_newest(): void
    {
        // Arrange
        $old = Product::factory()->create([
            'status' => 'published',
            'created_at' => now()->subDays(2),
        ]);
        $new = Product::factory()->create([
            'status' => 'published',
            'created_at' => now(),
        ]);

        // Act
        $result = $this->productRepository->paginate([
            'sort_by' => 'newest',
        ], 10);

        // Assert
        $this->assertEquals($new->id, $result->items()[0]->id);
    }

    public function test_paginate_sorts_by_popular(): void
    {
        // Arrange
        Product::factory()->create([
            'status' => 'published',
            'total_sales' => 5,
        ]);
        Product::factory()->create([
            'status' => 'published',
            'total_sales' => 20,
        ]);

        // Act
        $result = $this->productRepository->paginate([
            'sort_by' => 'popular',
        ], 10);

        // Assert
        $this->assertEquals(20, $result->items()[0]->total_sales);
    }

    public function test_get_featured_returns_featured_products_only(): void
    {
        // Arrange
        Product::factory()->count(3)->create([
            'status' => 'published',
            'is_featured' => true,
        ]);
        Product::factory()->count(2)->create([
            'status' => 'published',
            'is_featured' => false,
        ]);

        // Act
        $result = $this->productRepository->getFeatured(10);

        // Assert
        $this->assertCount(3, $result);
        foreach ($result as $product) {
            $this->assertTrue($product->is_featured);
        }
    }

    public function test_get_by_category_returns_products_in_category(): void
    {
        // Arrange
        $category = Category::factory()->create();
        Product::factory()->count(3)->create([
            'category_id' => $category->id,
            'status' => 'published',
        ]);
        Product::factory()->create(['status' => 'published']);

        // Act
        $result = $this->productRepository->getByCategory($category->id, 10);

        // Assert
        $this->assertCount(3, $result);
        foreach ($result as $product) {
            $this->assertEquals($category->id, $product->category_id);
        }
    }

    public function test_create_creates_new_product(): void
    {
        // Arrange
        $user = User::factory()->create();
        $category = Category::factory()->create();
        
        $data = [
            'seller_id' => $user->id,
            'category_id' => $category->id,
            'title' => 'Test Product',
            'slug' => 'test-product',
            'short_description' => 'Short desc',
            'long_description' => 'Long description',
            'price' => 49.99,
            'currency' => 'USD',
            'status' => 'draft',
            'version' => '1.0.0',
            'main_image_url' => 'https://example.com/image.jpg',
            'tech_stack' => ['PHP', 'Laravel'],
        ];

        // Act
        $result = $this->productRepository->create($data);

        // Assert
        $this->assertNotNull($result);
        $this->assertEquals('Test Product', $result->title);
        $this->assertDatabaseHas('products', [
            'slug' => 'test-product',
            'title' => 'Test Product',
        ]);
    }

    public function test_update_updates_product_data(): void
    {
        // Arrange
        $product = Product::factory()->create(['title' => 'Old Title']);
        $newData = ['title' => 'New Title'];

        // Act
        $result = $this->productRepository->update($product, $newData);

        // Assert
        $this->assertTrue($result);
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'title' => 'New Title',
        ]);
    }

    public function test_delete_removes_product(): void
    {
        // Arrange
        $product = Product::factory()->create();
        $productId = $product->id;

        // Act
        $result = $this->productRepository->delete($product);

        // Assert
        $this->assertTrue($result);
        $this->assertDatabaseMissing('products', ['id' => $productId]);
    }

    public function test_increment_sales_increases_total_sales(): void
    {
        // Arrange
        $product = Product::factory()->create(['total_sales' => 10]);

        // Act
        $result = $this->productRepository->incrementSales($product, 5);

        // Assert
        $this->assertTrue($result);
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'total_sales' => 15,
        ]);
    }

    public function test_update_rating_updates_rating_fields(): void
    {
        // Arrange
        $product = Product::factory()->create([
            'average_rating' => 4.0,
            'rating_count' => 10,
        ]);

        // Act
        $result = $this->productRepository->updateRating($product, 4.5, 15);

        // Assert
        $this->assertTrue($result);
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'average_rating' => 4.5,
            'rating_count' => 15,
        ]);
    }
}
