<?php

namespace App\Modules\Product\Services;

use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\Product\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Str;

class ProductService
{
    public function __construct(
        private readonly ProductRepositoryInterface $productRepository
    ) {}

    /**
     * Get a product by slug.
     */
    public function getBySlug(string $slug): ?Product
    {
        return $this->productRepository->findBySlug($slug);
    }

    /**
     * Get paginated products with filters.
     */
    public function getProducts(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return $this->productRepository->paginate($filters, $perPage);
    }

    /**
     * Get featured products.
     */
    public function getFeaturedProducts(int $limit = 10): Collection
    {
        return $this->productRepository->getFeatured($limit);
    }

    /**
     * Get products by category.
     */
    public function getProductsByCategory(int $categoryId, int $limit = 10): Collection
    {
        return $this->productRepository->getByCategory($categoryId, $limit);
    }

    /**
     * Search products.
     */
    public function searchProducts(string $query, int $perPage = 15): LengthAwarePaginator
    {
        return $this->productRepository->search($query, $perPage);
    }

    /**
     * Create a new product.
     */
    public function createProduct(array $data): Product
    {
        // Generate slug from title if not provided
        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['title']);
        }

        // Ensure unique slug
        $originalSlug = $data['slug'];
        $counter = 1;
        while ($this->productRepository->findBySlug($data['slug'])) {
            $data['slug'] = $originalSlug . '-' . $counter;
            $counter++;
        }

        // Set default values
        $data['status'] = $data['status'] ?? 'draft';
        $data['currency'] = $data['currency'] ?? 'USD';
        $data['version'] = $data['version'] ?? '1.0.0';

        return $this->productRepository->create($data);
    }

    /**
     * Update a product.
     */
    public function updateProduct(Product $product, array $data): bool
    {
        // Update slug if title changed
        if (isset($data['title']) && $data['title'] !== $product->title) {
            if (empty($data['slug'])) {
                $data['slug'] = Str::slug($data['title']);
            }

            // Ensure unique slug (excluding current product)
            $originalSlug = $data['slug'];
            $counter = 1;
            while (true) {
                $existing = $this->productRepository->findBySlug($data['slug']);
                if (!$existing || $existing->id === $product->id) {
                    break;
                }
                $data['slug'] = $originalSlug . '-' . $counter;
                $counter++;
            }
        }

        return $this->productRepository->update($product, $data);
    }

    /**
     * Delete a product.
     */
    public function deleteProduct(Product $product): bool
    {
        return $this->productRepository->delete($product);
    }

    /**
     * Publish a product.
     */
    public function publishProduct(Product $product): bool
    {
        return $this->productRepository->update($product, [
            'status' => 'published',
        ]);
    }

    /**
     * Record a product sale.
     */
    public function recordSale(Product $product, int $quantity = 1): bool
    {
        return $this->productRepository->incrementSales($product, $quantity);
    }

    /**
     * Update product rating based on new review.
     */
    public function updateRating(Product $product, float $newRating): bool
    {
        $currentTotal = $product->average_rating * $product->rating_count;
        $newRatingCount = $product->rating_count + 1;
        $newAverage = ($currentTotal + $newRating) / $newRatingCount;

        return $this->productRepository->updateRating(
            $product,
            round($newAverage, 2),
            $newRatingCount
        );
    }

    /**
     * Get a product by ID.
     */
    public function getById(int $id): ?Product
    {
        return $this->productRepository->find($id);
    }

    /**
     * Get seller's products with filters.
     */
    public function getSellerProducts(int $sellerId, array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $filters['seller_id'] = $sellerId;
        return $this->productRepository->paginate($filters, $perPage);
    }

    /**
     * Create a seller product.
     */
    public function createSellerProduct(array $data): Product
    {
        return $this->createProduct($data);
    }

    /**
     * Update a seller product.
     */
    public function updateSellerProduct(Product $product, array $data): bool
    {
        return $this->updateProduct($product, $data);
    }
}
