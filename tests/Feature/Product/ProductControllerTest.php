<?php

namespace Tests\Feature\Product;

use App\Modules\Product\Models\Category;
use App\Modules\Product\Models\Product;
use App\Modules\Review\Models\Review;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_homepage_displays_categories_and_featured_products(): void
    {
        // Arrange
        $categories = Category::factory()->count(3)->create();
        $featuredProducts = Product::factory()->count(4)->create([
            'status' => 'published',
            'is_featured' => true,
        ]);

        // Act
        $response = $this->get(route('home'));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->component('home')
            ->where('categories', fn($categories) => count($categories) >= 3)
            ->where('featuredProducts', fn($products) => count($products) >= 4)
        );
    }

    public function test_product_list_displays_published_products(): void
    {
        // Arrange
        Product::factory()->count(5)->create(['status' => 'published']);
        Product::factory()->count(2)->create(['status' => 'draft']);

        // Act
        $response = $this->get(route('products.list'));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->component('products/list')
            ->has('products.data', 5)
        );
    }

    public function test_product_list_filters_by_category(): void
    {
        // Arrange
        $category1 = Category::factory()->create();
        $category2 = Category::factory()->create();
        
        Product::factory()->count(3)->create([
            'category_id' => $category1->id,
            'status' => 'published',
        ]);
        Product::factory()->count(2)->create([
            'category_id' => $category2->id,
            'status' => 'published',
        ]);

        // Act
        $response = $this->get(route('products.list', [
            'category_ids' => [$category1->id],
        ]));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->component('products/list')
            ->has('products.data', 3)
        );
    }

    public function test_product_list_filters_by_price_range(): void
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
        $response = $this->get(route('products.list', [
            'min_price' => 40,
            'max_price' => 60,
        ]));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->has('products.data', 1)
            ->where('products.data.0.price', '50.00')
        );
    }

    public function test_product_list_filters_by_minimum_rating(): void
    {
        // Arrange
        Product::factory()->create([
            'average_rating' => 3.0,
            'status' => 'published',
        ]);
        Product::factory()->count(2)->create([
            'average_rating' => 4.5,
            'status' => 'published',
        ]);

        // Act
        $response = $this->get(route('products.list', [
            'min_rating' => 4.0,
        ]));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->has('products.data', 2)
        );
    }

    public function test_product_list_sorts_by_newest(): void
    {
        // Arrange
        $old = Product::factory()->create([
            'title' => 'Old Product',
            'status' => 'published',
            'created_at' => now()->subDays(2),
        ]);
        $new = Product::factory()->create([
            'title' => 'New Product',
            'status' => 'published',
            'created_at' => now(),
        ]);

        // Act
        $response = $this->get(route('products.list', [
            'sort_by' => 'newest',
        ]));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->where('products.data.0.title', 'New Product')
        );
    }

    public function test_product_list_sorts_by_popular(): void
    {
        // Arrange
        Product::factory()->create([
            'title' => 'Less Popular',
            'total_sales' => 5,
            'status' => 'published',
        ]);
        Product::factory()->create([
            'title' => 'Most Popular',
            'total_sales' => 50,
            'status' => 'published',
        ]);

        // Act
        $response = $this->get(route('products.list', [
            'sort_by' => 'popular',
        ]));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->where('products.data.0.title', 'Most Popular')
        );
    }

    public function test_product_show_displays_product_details(): void
    {
        // Arrange
        $product = Product::factory()->create([
            'slug' => 'test-product',
            'status' => 'published',
        ]);

        // Act
        $response = $this->get(route('products.show', $product->slug));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->component('products/show')
            ->where('product.id', $product->id)
            ->where('product.slug', 'test-product')
            ->has('product.seller')
            ->has('product.category')
        );
    }

    public function test_product_show_includes_related_products(): void
    {
        // Arrange
        $category = Category::factory()->create();
        $product = Product::factory()->create([
            'category_id' => $category->id,
            'status' => 'published',
        ]);
        Product::factory()->count(3)->create([
            'category_id' => $category->id,
            'status' => 'published',
        ]);

        // Act
        $response = $this->get(route('products.show', $product->slug));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->where('relatedProducts', fn($products) => count($products) >= 3)
        );
    }

    public function test_product_show_includes_reviews_and_stats(): void
    {
        // Arrange
        $product = Product::factory()->create(['status' => 'published']);
        
        Review::factory()->count(5)->create([
            'product_id' => $product->id,
            'rating' => 5,
        ]);

        // Act
        $response = $this->get(route('products.show', $product->slug));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->has('reviews', 5)
            ->has('reviewStats')
            ->where('reviewStats.rating_count', 5)
        );
    }

    public function test_product_show_returns_404_for_nonexistent_slug(): void
    {
        // Act
        $response = $this->get(route('products.show', 'nonexistent-slug'));

        // Assert
        $response->assertNotFound();
    }

    public function test_category_show_displays_category_products(): void
    {
        // Arrange
        $category = Category::factory()->create(['slug' => 'test-category']);
        Product::factory()->count(5)->create([
            'category_id' => $category->id,
            'status' => 'published',
        ]);

        // Act
        $response = $this->get(route('category.show', $category->slug));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->component('products/category')
            ->has('category')
            ->where('category.id', $category->id)
            ->where('category.name', $category->name)
            ->where('category.slug', $category->slug)
            ->where('category.description', $category->description)
            ->has('products.data', 5)
            ->where('filters.category_ids.0', $category->id)
        );
    }

    public function test_category_show_returns_404_for_nonexistent_slug(): void
    {
        // Act
        $response = $this->get(route('category.show', 'nonexistent'));

        // Assert
        $response->assertNotFound();
    }

    public function test_category_show_filters_and_sorts_products(): void
    {
        // Arrange
        $category = Category::factory()->create(['slug' => 'test-category']);
        
        Product::factory()->create([
            'category_id' => $category->id,
            'price' => 30.00,
            'total_sales' => 10,
            'status' => 'published',
        ]);
        Product::factory()->create([
            'category_id' => $category->id,
            'price' => 50.00,
            'total_sales' => 50,
            'status' => 'published',
        ]);

        // Act
        $response = $this->get(route('category.show', [
            'slug' => $category->slug,
            'sort_by' => 'popular',
            'min_price' => 40,
        ]));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->has('products.data', 1)
            ->where('products.data.0.price', '50.00')
        );
    }

    public function test_homepage_only_shows_published_featured_products(): void
    {
        // Arrange
        Product::factory()->count(2)->create([
            'status' => 'published',
            'is_featured' => true,
        ]);
        Product::factory()->count(3)->create([
            'status' => 'draft',
            'is_featured' => true,
        ]);

        // Act
        $response = $this->get(route('home'));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->has('featuredProducts', 2)
        );
    }

    public function test_product_list_pagination_works(): void
    {
        // Arrange
        Product::factory()->count(20)->create(['status' => 'published']);

        // Act - Get first page
        $response = $this->get(route('products.list', ['per_page' => 15]));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->has('products.data', 15)
            ->where('products.total', 20)
            ->where('products.per_page', 15)
        );
    }
}
