<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\Product\Models\Category;
use App\Modules\Product\Services\CategoryService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryManagementController extends Controller
{
    public function __construct(
        private readonly CategoryService $categoryService,
        private readonly AuditLogService $auditLogService
    ) {}

    /**
     * List all product categories.
     */
    public function index(Request $request): Response
    {
        $query = Category::withCount('products')
            ->with('parent');

        // Apply search filter
        if ($request->has('search') && $request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('description', 'like', "%{$request->search}%");
            });
        }

        // Apply parent filter
        if ($request->has('parent') && $request->parent) {
            if ($request->parent === 'root') {
                $query->whereNull('parent_category_id');
            } else {
                $query->where('parent_category_id', $request->parent);
            }
        }

        $categories = $query->orderBy('sort_order')->orderBy('name')->paginate(20);
        $parentCategories = Category::whereNull('parent_category_id')->orderBy('name')->get();

        return Inertia::render('admin/categories/index', [
            'categories' => $categories,
            'parentCategories' => $parentCategories,
            'filters' => [
                'search' => $request->search ?? '',
                'parent' => $request->parent ?? 'all',
            ],
        ]);
    }

    /**
     * Store a new category.
     */
    public function store(Request $request): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:categories,slug'],
            'description' => ['nullable', 'string', 'max:1000'],
            'parent_category_id' => ['nullable', 'exists:categories,id'],
            'image_url' => ['nullable', 'string', 'max:2048'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        try {
            $category = $this->categoryService->createCategory($validated);

            $this->auditLogService->log(
                $request->user()->id,
                'category_created',
                "Created product category: {$category->name}",
                $category,
                null,
                $request
            );

            return redirect()->back()->with('success', 'Category created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Update a category.
     */
    public function update(Request $request, Category $category): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:categories,slug,'.$category->id],
            'description' => ['nullable', 'string', 'max:1000'],
            'parent_category_id' => ['nullable', 'exists:categories,id'],
            'image_url' => ['nullable', 'string', 'max:2048'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        try {
            // Prevent circular reference
            if (isset($validated['parent_category_id']) && $validated['parent_category_id'] == $category->id) {
                return redirect()->back()->with('error', 'A category cannot be its own parent.');
            }

            $this->categoryService->updateCategory($category, $validated);

            $this->auditLogService->log(
                $request->user()->id,
                'category_updated',
                "Updated product category: {$category->name}",
                $category,
                null,
                $request
            );

            return redirect()->back()->with('success', 'Category updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Delete a category.
     */
    public function destroy(Request $request, Category $category): \Illuminate\Http\RedirectResponse
    {
        try {
            // Check if category has products
            if ($category->products()->count() > 0) {
                return redirect()->back()->with('error', 'Cannot delete category with existing products.');
            }

            // Check if category has children
            if ($category->children()->count() > 0) {
                return redirect()->back()->with('error', 'Cannot delete category with subcategories.');
            }

            $name = $category->name;
            $this->categoryService->deleteCategory($category);

            $this->auditLogService->log(
                $request->user()->id,
                'category_deleted',
                "Deleted product category: {$name}",
                null,
                null,
                $request
            );

            return redirect()->back()->with('success', 'Category deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}
