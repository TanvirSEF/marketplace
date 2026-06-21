<?php

namespace App\Modules\Product\Contracts;

use App\Modules\Product\Models\Category;
use Illuminate\Database\Eloquent\Collection;

interface CategoryRepositoryInterface
{
    /**
     * Find a category by ID.
     */
    public function find(int $id): ?Category;

    /**
     * Find a category by slug.
     */
    public function findBySlug(string $slug): ?Category;

    /**
     * Get all categories.
     */
    public function all(): Collection;

    /**
     * Get top-level categories (no parent).
     */
    public function getTopLevel(): Collection;

    /**
     * Get categories with product count.
     */
    public function withProductCount(): Collection;

    /**
     * Create a new category.
     */
    public function create(array $data): Category;

    /**
     * Update a category.
     */
    public function update(Category $category, array $data): bool;

    /**
     * Delete a category.
     */
    public function delete(Category $category): bool;

    /**
     * Get filtered categories.
     */
    public function getFiltered(array $filters = []): Collection;
}
