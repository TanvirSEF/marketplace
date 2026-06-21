<?php

use App\Modules\Review\Http\Controllers\ReviewController;
use Illuminate\Support\Facades\Route;

// Public review routes (read-only)
Route::prefix('products/{productId}/reviews')->group(function () {
    Route::get('/', [ReviewController::class, 'index'])->name('products.reviews.index');
    Route::get('/stats', [ReviewController::class, 'stats'])->name('products.reviews.stats');
    Route::get('/featured', [ReviewController::class, 'featured'])->name('products.reviews.featured');
});

// Review submission routes (Phase 3 - Segment 8)
Route::middleware(['auth', 'verified'])->prefix('api/products/{productId}/reviews')->group(function () {
    Route::post('/', [ReviewController::class, 'store'])->name('api.products.reviews.store');
});
