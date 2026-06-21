<?php

namespace App\Modules\Product\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Product\Http\Requests\StoreProductRequest;
use App\Modules\Product\Http\Requests\UpdateProductRequest;
use App\Modules\Product\Services\CategoryService;
use App\Modules\Product\Services\ProductService;
use App\Modules\Vendor\Services\VendorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SellerProductController extends Controller
{
    public function __construct(
        private readonly ProductService $productService,
        private readonly CategoryService $categoryService,
        private readonly VendorService $vendorService
    ) {}


    /**
     * Display a listing of the seller's products.
     */
    public function index(Request $request): Response|\Illuminate\Http\RedirectResponse
    {
        $profile = $this->vendorService->getSellerProfile($request->user()->id);

        if (!$profile || !$profile->isApproved()) {
            return redirect()->route('seller.dashboard')
                ->with('error', 'You must be an approved seller to manage products. Your seller application is currently ' . ($profile ? $profile->status : 'not submitted') . '.');
        }

        /** @var int|null $sellerId */
        $sellerId = auth()->id();
        
        if ($sellerId === null) {
            abort(401);
        }
        
        $filters = [
            'seller_id' => $sellerId,
            'status' => $request->input('status'),
            'search' => $request->input('search'),
        ];

        $products = $this->productService->getSellerProducts(
            auth()->id(),
            $filters,
            15
        );

        return Inertia::render('seller/products/index', [
            'products' => $products,
            'filters' => [
                'status' => $request->input('status'),
                'search' => $request->input('search'),
            ],
        ]);
    }

    /**
     * Show the form for creating a new product.
     */
    public function create(Request $request): Response|\Illuminate\Http\RedirectResponse
    {
        $profile = $this->vendorService->getSellerProfile($request->user()->id);

        if (!$profile || !$profile->isApproved()) {
            return redirect()->route('seller.dashboard')
                ->with('error', 'You must be an approved seller to add products. Your seller application is currently ' . ($profile ? $profile->status : 'not submitted') . '.');
        }

        $categories = $this->categoryService->getAllCategories();

        return Inertia::render('seller/products/create', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a newly created product in storage.
     */
    public function store(StoreProductRequest $request): RedirectResponse
    {
        $data = $request->validated();
        /** @var int $sellerId */
        /** @psalm-suppress UndefinedMethod */
        $sellerId = auth()->id();
        $data['seller_id'] = $sellerId;
        $data['status'] = 'pending_approval'; // All new products start as pending

        $this->productService->createSellerProduct($data);

        return redirect()->route('seller.products.index')
            ->with('success', 'Product created successfully and submitted for review');
    }

    /**
     * Show the form for editing the specified product.
     */
    public function edit(int $id): Response|RedirectResponse
    {
        $product = $this->productService->getById($id);

        // Ensure seller owns this product
        if ($product->seller_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        $categories = $this->categoryService->getAllCategories();

        return Inertia::render('seller/products/edit', [
            'product' => $product->load(['category', 'files']),
            'categories' => $categories,
        ]);
    }

    /**
     * Update the specified product in storage.
     */
    public function update(UpdateProductRequest $request, int $id): RedirectResponse
    {
        $product = $this->productService->getById($id);

        // Ensure seller owns this product
        if ($product->seller_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        $data = $request->validated();

        // If product was published and content changed, set back to pending
        if ($product->status === 'published' && $this->hasContentChanges($product, $data)) {
            $data['status'] = 'pending_approval';
        }

        $this->productService->updateSellerProduct($product, $data);

        return redirect()->route('seller.products.index')
            ->with('success', 'Product updated successfully');
    }

    /**
     * Remove the specified product from storage.
     */
    public function destroy(int $id): RedirectResponse
    {
        $product = $this->productService->getById($id);

        // Ensure seller owns this product
        if ($product->seller_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        // Soft delete or set status to disabled
        $this->productService->deleteProduct($product);

        return redirect()->back()
            ->with('success', 'Product deleted successfully');
    }

    /**
     * Check if there are content changes requiring re-approval.
     */
    private function hasContentChanges($product, array $data): bool
    {
        $contentFields = [
            'title',
            'short_description',
            'long_description',
            'rich_description',
            'price',
        ];

        foreach ($contentFields as $field) {
            if (isset($data[$field]) && $data[$field] !== $product->{$field}) {
                return true;
            }
        }

        return false;
    }
}
