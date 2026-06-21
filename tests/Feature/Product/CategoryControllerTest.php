<?php

namespace Tests\Feature\Product;

use App\Modules\Product\Models\Category;
use App\Modules\Product\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_category_index_displays_all_categories(): void
    {
        // Arrange
        Category::factory()->count(5)->create();

        // Act
        $response = $this->get(route('categories.index'));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->has('categories', 5)
        );
    }

    public function test_category_index_can_filter_by_parent_category(): void
    {
        // Arrange
        $parent = Category::factory()->create();
        Category::factory()->count(3)->create(['parent_category_id' => $parent->id]);
        Category::factory()->count(2)->create(['parent_category_id' => null]);

        // Act
        $response = $this->get(route('categories.index', [
            'parent_id' => $parent->id,
        ]));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->has('categories', 3)
        );
    }

    public function test_category_index_includes_product_count(): void
    {
        // Arrange
        $category = Category::factory()->create();
        Product::factory()->count(10)->create([
            'category_id' => $category->id,
            'status' => 'published',
        ]);

        // Act
        $response = $this->get(route('categories.index'));

        // Assert
        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->where('categories.0.products_count', 10)
        );
    }
}
