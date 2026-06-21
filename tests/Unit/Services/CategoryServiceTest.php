<?php

namespace Tests\Unit\Services;

use App\Modules\Product\Models\Category;
use App\Modules\Product\Services\CategoryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryServiceTest extends TestCase
{
    use RefreshDatabase;

    private CategoryService $categoryService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->categoryService = app(CategoryService::class);
    }

    public function test_get_by_slug_returns_category(): void
    {
        // Arrange
        $category = Category::factory()->create(['slug' => 'test-category']);

        // Act
        $result = $this->categoryService->getBySlug('test-category');

        // Assert
        $this->assertNotNull($result);
        $this->assertEquals($category->id, $result->id);
    }

    public function test_get_by_slug_returns_null_for_nonexistent_slug(): void
    {
        // Act
        $result = $this->categoryService->getBySlug('nonexistent');

        // Assert
        $this->assertNull($result);
    }

    public function test_get_all_categories_returns_all_categories(): void
    {
        // Arrange
        Category::factory()->count(5)->create();

        // Act
        $result = $this->categoryService->getAllCategories();

        // Assert
        $this->assertCount(5, $result);
    }

    public function test_get_top_level_categories_returns_only_parent_categories(): void
    {
        // Arrange
        $parent1 = Category::factory()->create(['parent_category_id' => null]);
        $parent2 = Category::factory()->create(['parent_category_id' => null]);
        $child = Category::factory()->create(['parent_category_id' => $parent1->id]);

        // Act
        $result = $this->categoryService->getTopLevelCategories();

        // Assert
        $this->assertCount(2, $result);
        $this->assertTrue($result->contains($parent1));
        $this->assertTrue($result->contains($parent2));
        $this->assertFalse($result->contains($child));
    }

    public function test_get_categories_with_product_count_includes_counts(): void
    {
        // Arrange
        $category = Category::factory()->create();
        \App\Modules\Product\Models\Product::factory()->count(3)->create([
            'category_id' => $category->id,
            'status' => 'published',
        ]);

        // Act
        $result = $this->categoryService->getCategoriesWithProductCount();

        // Assert
        $this->assertNotEmpty($result);
        $categoryWithCount = $result->firstWhere('id', $category->id);
        $this->assertNotNull($categoryWithCount);
        $this->assertEquals(3, $categoryWithCount->products_count);
    }

    public function test_create_category_generates_slug_from_name(): void
    {
        // Arrange
        $data = [
            'name' => 'WordPress Plugins',
            'description' => 'Best WordPress plugins',
        ];

        // Act
        $result = $this->categoryService->createCategory($data);

        // Assert
        $this->assertEquals('wordpress-plugins', $result->slug);
    }

    public function test_create_category_uses_provided_slug(): void
    {
        // Arrange
        $data = [
            'name' => 'Test Category',
            'slug' => 'custom-slug',
            'description' => 'Description',
        ];

        // Act
        $result = $this->categoryService->createCategory($data);

        // Assert
        $this->assertEquals('custom-slug', $result->slug);
    }

    public function test_create_category_ensures_unique_slug(): void
    {
        // Arrange
        Category::factory()->create(['slug' => 'duplicate-category']);
        
        $data = [
            'name' => 'Duplicate Category',
            'description' => 'Description',
        ];

        // Act
        $result = $this->categoryService->createCategory($data);

        // Assert
        $this->assertEquals('duplicate-category-1', $result->slug);
    }
}
