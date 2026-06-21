<?php

use App\Modules\Order\Http\Controllers\CheckoutController;
use App\Modules\Order\Http\Controllers\OrderController;
use App\Modules\Order\Http\Controllers\PaymentController;
use App\Modules\Order\Http\Controllers\SellerOrderController;
use App\Modules\Order\Http\Controllers\WebhookController;
use App\Modules\Order\Http\Controllers\WompiPaymentController;
use App\Modules\Order\Http\Controllers\WompiWebhookController;
use Illuminate\Support\Facades\Route;

// API Routes for Order Module
Route::middleware(['web', 'auth', 'verified'])->prefix('api')->group(function () {
    // Checkout endpoints
    Route::post('checkout', [CheckoutController::class, 'store'])->name('api.checkout.store');
    Route::post('checkout/validate', [CheckoutController::class, 'validate'])->name('api.checkout.validate');

    // Stripe payment endpoints
    Route::post('payment/create-session', [PaymentController::class, 'createCheckoutSession'])->name('api.payment.createSession');

    // Wompi payment endpoints
    Route::post('payment/wompi/create-session', [WompiPaymentController::class, 'createCheckoutSession'])->name('api.payment.wompi.createSession');
});

// Order UI Routes
Route::middleware(['web', 'auth', 'verified'])->group(function () {
    Route::get('orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('orders/{id}', [OrderController::class, 'show'])->name('orders.show');
});

// Seller Order Routes
Route::middleware(['web', 'auth', 'verified'])->prefix('seller')->group(function () {
    Route::get('sales', [SellerOrderController::class, 'index'])->name('seller.sales.index');
    Route::get('sales/{id}', [SellerOrderController::class, 'show'])->name('seller.sales.show');
});

// Stripe Payment UI Routes
Route::middleware(['web', 'auth', 'verified'])->group(function () {
    Route::get('payment/success', [PaymentController::class, 'success'])->name('payment.success');
    Route::get('payment/cancel', [PaymentController::class, 'cancel'])->name('payment.cancel');
});

// Wompi Payment UI Routes
Route::middleware(['web', 'auth', 'verified'])->group(function () {
    Route::get('payment/wompi/success', [WompiPaymentController::class, 'success'])->name('payment.wompi.success');
    Route::get('payment/wompi/cancel', [WompiPaymentController::class, 'cancel'])->name('payment.wompi.cancel');
});

// Stripe Webhook Route (no CSRF, no auth)
Route::post('webhook/stripe', [WebhookController::class, 'handle'])->name('webhook.stripe');

// Wompi Webhook Route (no CSRF, no auth)
Route::post('webhook/wompi', [WompiWebhookController::class, 'handle'])->name('webhook.wompi');
