<?php

namespace App\Modules\Product\Repositories;

use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\Product\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class ProductRepository implements ProductRepositoryInterface
{
    /**
     * Find a product by ID.
     */
    public function find(int $id): ?Product
    {
        return Product::with(['seller', 'category'])->find($id);
    }

    /**
     * Find a product by slug.
     */
    public function findBySlug(string $slug): ?Product
    {
        return Product::with(['seller', 'category', 'files'])
            ->where('slug', $slug)
            ->first();
    }

    /**
     * Get paginated products with optional filters.
     */
    public function paginate(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = Product::with(['seller', 'category']);

        // Only filter published products for public listings
        // Seller product listings should show all their products
        if (empty($filters['seller_id'])) {
            $query->published();
        }

        // Apply seller filter
        if (!empty($filters['seller_id'])) {
            $query->where('seller_id', $filters['seller_id']);
        }

        // Apply status filter
        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        // Apply category filter
        if (!empty($filters['category_ids'])) {
            $query->whereIn('category_id', $filters['category_ids']);
        }

        // Apply price range filter
        if (isset($filters['min_price']) && isset($filters['max_price'])) {
            $query->priceBetween($filters['min_price'], $filters['max_price']);
        } elseif (isset($filters['min_price'])) {
            $query->where('price', '>=', $filters['min_price']);
        } elseif (isset($filters['max_price'])) {
            $query->where('price', '<=', $filters['max_price']);
        }

        // Apply rating filter
        if (isset($filters['min_rating'])) {
            $query->minRating($filters['min_rating']);
        }

        // Apply tags filter (search in tech_stack)
        if (!empty($filters['tags'])) {
            $query->where(function ($q) use ($filters) {
                foreach ($filters['tags'] as $tag) {
                    $q->orWhereJsonContains('tech_stack', $tag);
                }
            });
        }

        // Apply search
        if (!empty($filters['search'])) {
            $query->search($filters['search']);
        }

        // Apply sorting
        $sortBy = $filters['sort_by'] ?? 'newest';
        match ($sortBy) {
            'newest' => $query->latest(),
            'popular' => $query->orderBy('total_sales', 'desc'),
            'best_sellers' => $query->orderByRaw('(price * total_sales) desc'), // Sort by revenue
            'price_low' => $query->orderBy('price', 'asc'),
            'price_high' => $query->orderBy('price', 'desc'),
            'rating' => $query->orderBy('average_rating', 'desc'),
            default => $query->latest(),
        };

        return $query->paginate($perPage);
    }

    /**
     * Get featured products.
     */
    public function getFeatured(int $limit = 10): Collection
    {
        return Product::with(['seller', 'category'])
            ->published()
            ->featured()
            ->orderBy('total_sales', 'desc')
            ->limit($limit)
            ->get();
    }

    /**
     * Get products by category.
     */
    public function getByCategory(int $categoryId, int $limit = 10): Collection
    {
        return Product::with(['seller', 'category'])
            ->published()
            ->inCategory($categoryId)
            ->orderBy('total_sales', 'desc')
            ->limit($limit)
            ->get();
    }

    /**
     * Search products by query.
     */
    public function search(string $query, int $perPage = 15): LengthAwarePaginator
    {
        return Product::with(['seller', 'category'])
            ->published()
            ->search($query)
            ->orderBy('total_sales', 'desc')
            ->paginate($perPage);
    }

    /**
     * Create a new product.
     */
    public function create(array $data): Product
    {
        return Product::create($data);
    }

    /**
     * Update a product.
     */
    public function update(Product $product, array $data): bool
    {
        return $product->update($data);
    }

    /**
     * Delete a product.
     */
    public function delete(Product $product): bool
    {
        return $product->delete();
    }

    /**
     * Increment product sales count.
     */
    public function incrementSales(Product $product, int $quantity = 1): bool
    {
        return $product->increment('total_sales', $quantity);
    }

    /**
     * Update product rating.
     */
    public function updateRating(Product $product, float $averageRating, int $ratingCount): bool
    {
        return $product->update([
            'average_rating' => $averageRating,
            'rating_count' => $ratingCount,
        ]);
    }

    /**
     * Count approved products.
     */
    public function countApproved(): int
    {
        return Product::where('status', 'published')->count();
    }

    /**
     * Get total items sold across all products.
     */
    public function totalItemsSold(): int
    {
        return (int) Product::sum('total_sales');
    }
}
