<?php

use App\Modules\Vendor\Http\Controllers\SellerPaymentController;
use App\Modules\Vendor\Http\Controllers\VendorController;
use Illuminate\Support\Facades\Route;

// Public Seller Profile Route (needs web middleware for Inertia)
Route::middleware(['web'])->group(function () {
    Route::get('/sellers', [VendorController::class, 'index'])->name('sellers.index');
    Route::get('/sellers/{id}', [VendorController::class, 'show'])->name('sellers.show');
});

// Vendor Application Routes
Route::middleware(['web', 'auth', 'verified'])->group(function () {
    // Become a seller
    Route::get('/become-seller', [VendorController::class, 'create'])->name('seller.apply');
    Route::post('/api/seller/apply', [VendorController::class, 'store'])->name('api.seller.store');
    Route::get('/api/seller/status', [VendorController::class, 'status'])->name('api.seller.status');
});

// Seller Dashboard Routes
Route::middleware(['web', 'auth', 'verified'])->group(function () {
    Route::get('/seller/dashboard', [VendorController::class, 'dashboard'])->name('seller.dashboard');
    Route::get('/seller/profile/edit', [VendorController::class, 'edit'])->name('seller.profile.edit');
    Route::put('/api/seller/profile', [VendorController::class, 'update'])->name('api.seller.profile.update');
});

// Seller Payment Routes
Route::middleware(['web', 'auth', 'verified'])->group(function () {
    // Payment page views (Inertia)
    Route::get('/seller/payments', [SellerPaymentController::class, 'index'])->name('seller.payments');
    Route::get('/seller/payments/transactions', [SellerPaymentController::class, 'transactions'])->name('seller.payments.transactions');
    Route::get('/seller/payments/payouts', [SellerPaymentController::class, 'payouts'])->name('seller.payments.payouts');
    Route::get('/seller/payments/settings', [SellerPaymentController::class, 'settings'])->name('seller.payments.settings');

    // Payment API routes
    Route::put('/api/seller/payments/settings', [SellerPaymentController::class, 'updateSettings'])->name('api.seller.payments.settings');
    Route::post('/api/seller/payments/withdraw', [SellerPaymentController::class, 'withdraw'])->name('api.seller.payments.withdraw');
    Route::get('/api/seller/payments/transactions', [SellerPaymentController::class, 'apiTransactions'])->name('api.seller.payments.transactions');
    Route::get('/api/seller/payments/summary', [SellerPaymentController::class, 'apiSummary'])->name('api.seller.payments.summary');

    // Stripe Connect routes
    Route::get('/seller/payments/stripe/connect', [SellerPaymentController::class, 'stripeConnect'])->name('seller.payments.stripe.connect');
    Route::get('/seller/payments/stripe/callback', [SellerPaymentController::class, 'stripeCallback'])->name('seller.payments.stripe.callback');
});
