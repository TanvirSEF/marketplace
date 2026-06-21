<?php

namespace App\Modules\Product\Repositories;

use App\Modules\Product\Contracts\CategoryRepositoryInterface;
use App\Modules\Product\Models\Category;
use Illuminate\Database\Eloquent\Collection;

class CategoryRepository implements CategoryRepositoryInterface
{
    /**
     * Find a category by ID.
     */
    public function find(int $id): ?Category
    {
        return Category::find($id);
    }

    /**
     * Find a category by slug.
     */
    public function findBySlug(string $slug): ?Category
    {
        return Category::where('slug', $slug)->first();
    }

    /**
     * Get all categories.
     */
    public function all(): Collection
    {
        return Category::orderBy('sort_order')->get();
    }

    /**
     * Get top-level categories (no parent).
     */
    public function getTopLevel(): Collection
    {
        return Category::whereNull('parent_category_id')
            ->orderBy('sort_order')
            ->get();
    }

    /**
     * Get categories with product count.
     */
    public function withProductCount(): Collection
    {
        return Category::withCount('products')
            ->orderBy('sort_order')
            ->get();
    }

    /**
     * Create a new category.
     */
    public function create(array $data): Category
    {
        return Category::create($data);
    }

    /**
     * Update a category.
     */
    public function update(Category $category, array $data): bool
    {
        return $category->update($data);
    }

    /**
     * Delete a category.
     */
    public function delete(Category $category): bool
    {
        return $category->delete();
    }

    /**
     * Get filtered categories.
     */
    public function getFiltered(array $filters = []): Collection
    {
        $query = Category::query()->withCount('products');

        // Filter by search query
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter by parent category
        if (isset($filters['parent_id'])) {
            if ($filters['parent_id'] === null) {
                $query->whereNull('parent_category_id');
            } else {
                $query->where('parent_category_id', $filters['parent_id']);
            }
        }

        // Sorting
        $sortBy = $filters['sort_by'] ?? 'name_asc';
        switch ($sortBy) {
            case 'name_desc':
                $query->orderBy('name', 'desc');
                break;
            case 'products_desc':
                $query->orderBy('products_count', 'desc');
                break;
            case 'products_asc':
                $query->orderBy('products_count', 'asc');
                break;
            case 'name_asc':
            default:
                $query->orderBy('name', 'asc');
                break;
        }

        // Secondary sort by name for consistent ordering
        if ($sortBy !== 'name_asc' && $sortBy !== 'name_desc') {
            $query->orderBy('name', 'asc');
        }

        return $query->get();
    }
}
