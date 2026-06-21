<?php

use App\Modules\Product\Http\Controllers\CategoryController;
use App\Modules\Product\Http\Controllers\FavoriteController;
use App\Modules\Product\Http\Controllers\ProductController;
use App\Modules\Product\Http\Controllers\SellerProductController;
use Illuminate\Support\Facades\Route;

// Public routes - all need web middleware for Inertia shared props
Route::middleware(['web'])->group(function () {
    Route::get('/', [ProductController::class, 'index'])->name('home');
    Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::get('/products', [ProductController::class, 'list'])->name('products.list');
    Route::get('/products/search', [ProductController::class, 'search'])->name('products.search');
    Route::get('/popular', [ProductController::class, 'popular'])->name('products.popular');
    Route::get('/new-arrivals', [ProductController::class, 'newArrivals'])->name('products.new-arrivals');
    Route::get('/best-sellers', [ProductController::class, 'bestSellers'])->name('products.best-sellers');
    Route::get('/category/{slug}', [ProductController::class, 'category'])->name('category.show');
    Route::get('/products/{slug}', [ProductController::class, 'show'])->name('products.show');
});

// Redirect common mistakes to correct seller routes
Route::get('/products/create', fn() => redirect('/seller/products/create'))
    ->middleware(['web', 'auth', 'verified']);

// Seller Product Management Routes (Phase 3 - Segment 7)
Route::middleware(['web', 'auth', 'verified'])->prefix('seller/products')->group(function () {
    Route::get('/', [SellerProductController::class, 'index'])->name('seller.products.index');
    Route::get('/create', [SellerProductController::class, 'create'])->name('seller.products.create');
    Route::get('/{id}/edit', [SellerProductController::class, 'edit'])->name('seller.products.edit');
});

// Seller Product API Routes
Route::middleware(['web', 'auth', 'verified'])->prefix('api/seller/products')->group(function () {
    Route::post('/', [SellerProductController::class, 'store'])->name('api.seller.products.store');
    Route::put('/{id}', [SellerProductController::class, 'update'])->name('api.seller.products.update');
    Route::delete('/{id}', [SellerProductController::class, 'destroy'])->name('api.seller.products.destroy');
});

// Favorite API Routes
Route::middleware(['web', 'auth'])->prefix('api/products')->group(function () {
    Route::post('/{product}/favorite', [FavoriteController::class, 'toggle'])->name('api.products.favorite');
    Route::get('/{product}/favorite', [FavoriteController::class, 'check'])->name('api.products.favorite.check');
});
