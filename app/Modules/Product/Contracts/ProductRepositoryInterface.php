<?php

namespace App\Modules\Product\Contracts;

use App\Modules\Product\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface ProductRepositoryInterface
{
    /**
     * Find a product by ID.
     */
    public function find(int $id): ?Product;

    /**
     * Find a product by slug.
     */
    public function findBySlug(string $slug): ?Product;

    /**
     * Get paginated products with optional filters.
     */
    public function paginate(array $filters = [], int $perPage = 15): LengthAwarePaginator;

    /**
     * Get featured products.
     */
    public function getFeatured(int $limit = 10): Collection;

    /**
     * Get products by category.
     */
    public function getByCategory(int $categoryId, int $limit = 10): Collection;

    /**
     * Search products by query.
     */
    public function search(string $query, int $perPage = 15): LengthAwarePaginator;

    /**
     * Create a new product.
     */
    public function create(array $data): Product;

    /**
     * Update a product.
     */
    public function update(Product $product, array $data): bool;

    /**
     * Delete a product.
     */
    public function delete(Product $product): bool;

    /**
     * Increment product sales count.
     */
    public function incrementSales(Product $product, int $quantity = 1): bool;

    /**
     * Update product rating.
     */
    public function updateRating(Product $product, float $averageRating, int $ratingCount): bool;

    /**
     * Count approved products.
     */
    public function countApproved(): int;

    /**
     * Get total items sold across all products.
     */
    public function totalItemsSold(): int;
}
