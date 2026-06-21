<?php

namespace App\Modules\Product\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use App\Modules\Product\Services\CategoryService;
use App\Modules\Product\Services\ProductService;
use App\Modules\Review\Services\ReviewService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function __construct(
        private readonly ProductService $productService,
        private readonly CategoryService $categoryService,
        private readonly ReviewService $reviewService
    ) {}

    /**
     * Display the homepage with categories and featured products.
     */
    public function index(): Response
    {
        $categories = $this->categoryService->getCategoriesWithProductCount();
        $featuredProducts = $this->productService->getFeaturedProducts(8);

        return Inertia::render('home', [
            'categories' => $categories,
            'featuredProducts' => $featuredProducts,
        ]);
    }

    /**
     * Display the product listing page with filters.
     */
    public function list(Request $request): Response
    {
        $filters = [
            'category_ids' => $request->input('category_ids', []),
            'min_price' => $request->input('min_price'),
            'max_price' => $request->input('max_price'),
            'min_rating' => $request->input('min_rating'),
            'tags' => $request->input('tags', []),
            'search' => $request->input('search'),
            'sort_by' => $request->input('sort_by', 'newest'),
        ];

        $products = $this->productService->getProducts($filters, 15);
        $categories = $this->categoryService->getCategoriesWithProductCount();

        return Inertia::render('products/list', [
            'products' => $products,
            'categories' => $categories,
            'filters' => $filters,
        ]);
    }

    /**
     * Display a single product by slug.
     */
    public function show(string $slug): Response
    {
        $product = $this->productService->getBySlug($slug);

        if (!$product) {
            abort(404);
        }

        // Get related products from the same category
        $relatedProducts = $this->productService->getProductsByCategory(
            $product->category_id,
            4
        );

        // Get reviews and stats
        $reviews = $this->reviewService->getProductReviewsCollection($product->id, 10);
        $reviewStats = $this->reviewService->getProductReviewStats($product->id);

        // Check user purchase and review status
        $userHasPurchased = false;
        $userHasReviewed = false;
        $isFavorited = false;

        /** @var \Illuminate\Contracts\Auth\Guard $auth */
        $auth = auth();
        /** @psalm-suppress UndefinedInterfaceMethod */
        if ($auth->check()) {
            /** @var int $userId */
            /** @psalm-suppress UndefinedInterfaceMethod */
            $userId = $auth->id();
            $userHasPurchased = $this->reviewService->hasUserPurchased($product->id, $userId);
            $userHasReviewed = !$this->reviewService->canUserReview($product->id, $userId);

            // Check if product is favorited by user
            $isFavorited = Favorite::where('user_id', $userId)
                ->where('product_id', $product->id)
                ->exists();
        }

        return Inertia::render('products/show', [
            'product' => $product->load(['seller', 'category', 'files']),
            'relatedProducts' => $relatedProducts,
            'reviews' => $reviews,
            'reviewStats' => $reviewStats,
            'userHasPurchased' => $userHasPurchased,
            'userHasReviewed' => $userHasReviewed,
            'isFavorited' => $isFavorited,
        ]);
    }

    /**
     * Display products by category.
     */
    public function category(string $slug, Request $request): Response
    {
        $category = $this->categoryService->getBySlug($slug);

        if (!$category) {
            abort(404);
        }

        $filters = [
            'category_ids' => [$category->id],
            'min_price' => $request->input('min_price'),
            'max_price' => $request->input('max_price'),
            'min_rating' => $request->input('min_rating'),
            'tags' => $request->input('tags', []),
            'search' => $request->input('search'),
            'sort_by' => $request->input('sort_by', 'newest'),
        ];

        $products = $this->productService->getProducts($filters, 15);
        $categories = $this->categoryService->getCategoriesWithProductCount();

        return Inertia::render('products/category', [
            'category' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'parent_category_id' => $category->parent_category_id,
                'image_url' => $category->image_url,
                'created_at' => $category->created_at->toISOString(),
                'updated_at' => $category->updated_at->toISOString(),
            ],
            'products' => $products,
            'categories' => $categories,
            'filters' => $filters,
        ]);
    }

    /**
     * Search products.
     */
    public function search(Request $request): Response
    {
        $query = $request->input('q', '');
        $products = $this->productService->searchProducts($query, 15);
        $categories = $this->categoryService->getCategoriesWithProductCount();

        return Inertia::render('products/search', [
            'query' => $query,
            'products' => $products,
            'categories' => $categories,
        ]);
    }

    /**
     * Display popular products sorted by total sales.
     */
    public function popular(Request $request): Response
    {
        $filters = [
            'sort_by' => 'popular',
            'search' => $request->input('search'),
            'category_ids' => $request->input('category_ids', []),
            'min_price' => $request->input('min_price'),
            'max_price' => $request->input('max_price'),
            'min_rating' => $request->input('min_rating'),
        ];

        $products = $this->productService->getProducts($filters, 24);
        $categories = $this->categoryService->getCategoriesWithProductCount();

        return Inertia::render('products/popular', [
            'products' => $products,
            'categories' => $categories,
            'filters' => $filters,
        ]);
    }

    /**
     * Display new arrivals sorted by newest first.
     */
    public function newArrivals(Request $request): Response
    {
        $filters = [
            'sort_by' => 'newest',
            'search' => $request->input('search'),
            'category_ids' => $request->input('category_ids', []),
            'min_price' => $request->input('min_price'),
            'max_price' => $request->input('max_price'),
            'min_rating' => $request->input('min_rating'),
        ];

        $products = $this->productService->getProducts($filters, 24);
        $categories = $this->categoryService->getCategoriesWithProductCount();

        return Inertia::render('products/new-arrivals', [
            'products' => $products,
            'categories' => $categories,
            'filters' => $filters,
        ]);
    }

    /**
     * Display best sellers sorted by revenue (price × total_sales).
     */
    public function bestSellers(Request $request): Response
    {
        $filters = [
            'sort_by' => 'best_sellers', // Sort by revenue for best sellers
            'search' => $request->input('search'),
            'category_ids' => $request->input('category_ids', []),
            'min_price' => $request->input('min_price'),
            'max_price' => $request->input('max_price'),
            'min_rating' => $request->input('min_rating'),
        ];

        $products = $this->productService->getProducts($filters, 24);
        $categories = $this->categoryService->getCategoriesWithProductCount();

        return Inertia::render('products/best-sellers', [
            'products' => $products,
            'categories' => $categories,
            'filters' => $filters,
        ]);
    }
}
