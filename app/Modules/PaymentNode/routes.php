<?php

use App\Modules\PaymentNode\Http\Controllers\DevNodeController;
use App\Modules\PaymentNode\Http\Controllers\NodeWebhookController;
use App\Modules\PaymentNode\Http\Middleware\EnsureNodeEnabled;
use App\Modules\PaymentNode\Http\Middleware\VerifyDevNodeSignature;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Dev Pay Node API Routes
|--------------------------------------------------------------------------
|
| These routes match the exact URL format the Dev Pay hub expects when
| communicating with payment nodes. The hub sends HMAC-signed requests to
| these endpoints and receives status updates via webhooks.
|
*/

// Node API — WordPress-compatible URL format matching hub expectations
Route::prefix('wp-json/devnode/v1')->middleware([EnsureNodeEnabled::class])->group(function () {

    // Health check — no authentication required
    Route::get('/ping', [DevNodeController::class, 'ping'])
        ->name('devnode.ping');

    // Configuration — return supported payment methods
    // Publicly accessible so the hub can auto-detect active gateways
    // without HMAC overhead (only exposes gateway names and currency).
    Route::get('/config', [DevNodeController::class, 'config'])
        ->name('devnode.config');

    // All payment endpoints require HMAC signature verification
    Route::middleware([VerifyDevNodeSignature::class])->group(function () {

        // Payment creation endpoints (one per gateway)
        Route::post('/stripe/pay', [DevNodeController::class, 'stripePay'])
            ->name('devnode.stripe.pay');

        Route::post('/paypal/pay', [DevNodeController::class, 'paypalPay'])
            ->name('devnode.paypal.pay');

        Route::post('/custom/pay', [DevNodeController::class, 'customPay'])
            ->name('devnode.custom.pay');

        Route::post('/wompi/pay', [DevNodeController::class, 'wompiPay'])
            ->name('devnode.wompi.pay');
    });
});

// Wompi webhook route for node-originated payments — called by Wompi, not by the hub
Route::post('webhook/node/wompi', [NodeWebhookController::class, 'handleWompi'])
    ->name('webhook.node.wompi');

// Node webhook routes — called by Stripe/PayPal, not by the hub
// Outside the wp-json prefix, uses Stripe's own signature verification
Route::post('webhook/node/stripe', [NodeWebhookController::class, 'handleStripe'])
    ->name('webhook.node.stripe');
