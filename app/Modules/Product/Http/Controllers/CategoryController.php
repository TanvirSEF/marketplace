<?php

namespace App\Modules\Product\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Product\Http\Requests\CategoryListRequest;
use App\Modules\Product\Services\CategoryService;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function __construct(
        private readonly CategoryService $categoryService
    ) {}

    /**
     * Display a listing of categories.
     */
    public function index(CategoryListRequest $request): Response
    {
        $filters = $request->validated();

        // Convert 'all' to null for parent_id filter
        if (isset($filters['parent_id']) && $filters['parent_id'] === 'all') {
            unset($filters['parent_id']);
        }

        $data = $this->categoryService->getFilteredCategories($filters);

        return Inertia::render('categories', [
            'categories' => $data['categories']->map(fn($category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'parent_category_id' => $category->parent_category_id,
                'products_count' => $category->products_count ?? 0,
                'image_url' => $category->image_url,
                'created_at' => $category->created_at->toISOString(),
                'updated_at' => $category->updated_at->toISOString(),
            ]),
            'parentCategories' => $data['parentCategories']->map(fn($category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'parent_category_id' => $category->parent_category_id,
                'products_count' => $category->products_count ?? 0,
                'image_url' => $category->image_url,
                'created_at' => $category->created_at->toISOString(),
                'updated_at' => $category->updated_at->toISOString(),
            ]),
            'filters' => $filters,
        ]);
    }
}
