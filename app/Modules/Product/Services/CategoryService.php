<?php

namespace App\Modules\Product\Services;

use App\Modules\Product\Contracts\CategoryRepositoryInterface;
use App\Modules\Product\Models\Category;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Str;

class CategoryService
{
    public function __construct(
        private readonly CategoryRepositoryInterface $categoryRepository
    ) {}

    /**
     * Get a category by slug.
     */
    public function getBySlug(string $slug): ?Category
    {
        return $this->categoryRepository->findBySlug($slug);
    }

    /**
     * Get all categories.
     */
    public function getAllCategories(): Collection
    {
        return $this->categoryRepository->all();
    }

    /**
     * Get top-level categories.
     */
    public function getTopLevelCategories(): Collection
    {
        return $this->categoryRepository->getTopLevel();
    }

    /**
     * Get categories with product count.
     */
    public function getCategoriesWithProductCount(): Collection
    {
        return $this->categoryRepository->withProductCount();
    }

    /**
     * Create a new category.
     */
    public function createCategory(array $data): Category
    {
        // Generate slug from name if not provided
        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }

        // Ensure unique slug
        $originalSlug = $data['slug'];
        $counter = 1;
        while ($this->categoryRepository->findBySlug($data['slug'])) {
            $data['slug'] = $originalSlug . '-' . $counter;
            $counter++;
        }

        return $this->categoryRepository->create($data);
    }

    /**
     * Update a category.
     */
    public function updateCategory(Category $category, array $data): bool
    {
        // Update slug if name changed
        if (isset($data['name']) && $data['name'] !== $category->name) {
            if (empty($data['slug'])) {
                $data['slug'] = Str::slug($data['name']);
            }

            // Ensure unique slug (excluding current category)
            $originalSlug = $data['slug'];
            $counter = 1;
            while (true) {
                $existing = $this->categoryRepository->findBySlug($data['slug']);
                if (!$existing || $existing->id === $category->id) {
                    break;
                }
                $data['slug'] = $originalSlug . '-' . $counter;
                $counter++;
            }
        }

        return $this->categoryRepository->update($category, $data);
    }

    /**
     * Delete a category.
     */
    public function deleteCategory(Category $category): bool
    {
        return $this->categoryRepository->delete($category);
    }

    /**
     * Get filtered categories for listing page.
     */
    public function getFilteredCategories(array $filters = []): array
    {
        // Get filtered categories
        $categories = $this->categoryRepository->getFiltered($filters);

        // Get parent categories for filter dropdown
        $parentCategories = $this->categoryRepository->getTopLevel();

        return [
            'categories' => $categories,
            'parentCategories' => $parentCategories,
        ];
    }
}
