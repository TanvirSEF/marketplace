<?php

namespace Tests\Feature;

use App\Modules\Product\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryListingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Create test categories
        Category::create([
            'name' => 'WordPress',
            'slug' => 'wordpress',
            'description' => 'WordPress themes and plugins',
            'sort_order' => 1,
        ]);

        Category::create([
            'name' => 'PHP Scripts',
            'slug' => 'php-scripts',
            'description' => 'Complete PHP applications',
            'sort_order' => 2,
        ]);

        Category::create([
            'name' => 'JavaScript',
            'slug' => 'javascript',
            'description' => 'React, Vue, Angular frameworks',
            'sort_order' => 3,
        ]);
    }

    public function test_categories_page_can_be_rendered()
    {
        $response = $this->get(route('categories.index'));

        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->has('categories')
            ->has('parentCategories')
            ->has('filters')
        );
    }

    public function test_categories_are_returned_with_product_count()
    {
        $response = $this->get(route('categories.index'));

        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->has('categories', 3)
            ->has('categories.0', fn($category) => $category
                ->has('id')
                ->has('name')
                ->has('slug')
                ->has('description')
                ->has('parent_category_id')
                ->has('products_count')
                ->has('image_url')
                ->has('created_at')
                ->has('updated_at')
            )
        );
    }

    public function test_categories_can_be_searched_by_name()
    {
        $response = $this->get(route('categories.index', ['search' => 'WordPress']));

        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->has('categories', 1)
            ->where('categories.0.name', 'WordPress')
        );
    }

    public function test_categories_can_be_searched_by_description()
    {
        $response = $this->get(route('categories.index', ['search' => 'React']));

        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->has('categories', 1)
            ->where('categories.0.slug', 'javascript')
        );
    }

    public function test_categories_can_be_sorted_by_name_ascending()
    {
        $response = $this->get(route('categories.index', ['sort_by' => 'name_asc']));

        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->where('categories.0.name', 'JavaScript')
            ->where('categories.1.name', 'PHP Scripts')
            ->where('categories.2.name', 'WordPress')
        );
    }

    public function test_categories_can_be_sorted_by_name_descending()
    {
        $response = $this->get(route('categories.index', ['sort_by' => 'name_desc']));

        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->where('categories.0.name', 'WordPress')
            ->where('categories.1.name', 'PHP Scripts')
            ->where('categories.2.name', 'JavaScript')
        );
    }

    public function test_categories_can_be_filtered_by_parent_category()
    {
        // Create parent and child categories
        $parent = Category::create([
            'name' => 'Programming',
            'slug' => 'programming',
            'description' => 'Programming languages',
            'sort_order' => 10,
        ]);

        $child = Category::create([
            'name' => 'Python',
            'slug' => 'python',
            'description' => 'Python scripts',
            'parent_category_id' => $parent->id,
            'sort_order' => 1,
        ]);

        $response = $this->get(route('categories.index', ['parent_id' => $parent->id]));

        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->has('categories', 1)
            ->where('categories.0.name', 'Python')
            ->where('categories.0.parent_category_id', $parent->id)
        );
    }

    public function test_categories_return_empty_for_invalid_search()
    {
        $response = $this->get(route('categories.index', ['search' => 'NonExistent']));

        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->has('categories', 0)
        );
    }

    public function test_categories_filters_are_preserved_in_response()
    {
        $filters = [
            'search' => 'PHP',
            'sort_by' => 'name_desc',
        ];

        $response = $this->get(route('categories.index', $filters));

        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->where('filters.search', 'PHP')
            ->where('filters.sort_by', 'name_desc')
        );
    }

    public function test_invalid_sort_option_is_rejected()
    {
        $response = $this->get(route('categories.index', ['sort_by' => 'invalid']));

        $response->assertSessionHasErrors('sort_by');
    }

    public function test_invalid_parent_id_is_rejected()
    {
        $response = $this->get(route('categories.index', ['parent_id' => 9999]));

        $response->assertSessionHasErrors('parent_id');
    }

    public function test_parent_categories_are_returned_for_filter_dropdown()
    {
        // Create parent categories
        $parent1 = Category::create([
            'name' => 'Web Development',
            'slug' => 'web-development',
            'description' => 'Web development tools',
            'sort_order' => 20,
        ]);

        $parent2 = Category::create([
            'name' => 'Mobile Development',
            'slug' => 'mobile-development',
            'description' => 'Mobile app development',
            'sort_order' => 21,
        ]);

        // Create child category
        Category::create([
            'name' => 'iOS',
            'slug' => 'ios',
            'description' => 'iOS app templates',
            'parent_category_id' => $parent2->id,
            'sort_order' => 1,
        ]);

        $response = $this->get(route('categories.index'));

        $response->assertInertia(fn($page) => $page
            ->component('categories')
            ->has('parentCategories', 5) // Original 3 + 2 new parent categories
        );
    }
}
