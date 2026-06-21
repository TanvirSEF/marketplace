<?php

use App\Modules\Api\Http\Controllers\ApiTokenController;
use App\Modules\Api\Http\Controllers\LicenseActivationController;
use App\Modules\Api\Http\Controllers\PurchaseVerificationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (External API - Sanctum Auth)
|--------------------------------------------------------------------------
|
| These routes are for the external API that sellers use to verify
| purchase codes. They use Sanctum token authentication.
|
*/

// API v1 Routes
Route::prefix('api/v1')->middleware(['throttle:60,1'])->group(function () {
    // Purchase Verification Endpoint (Requires Sanctum Auth)
    Route::middleware(['auth:sanctum'])->group(function () {
        Route::get('/verify-purchase', [PurchaseVerificationController::class, 'verify'])
            ->name('api.v1.verify-purchase');
        
        // Additional API endpoints for sellers
        Route::get('/seller/sales', [PurchaseVerificationController::class, 'sellerSales'])
            ->name('api.v1.seller.sales');
        
        // Buyer purchase codes
        Route::get('/buyer/purchase-codes', [PurchaseVerificationController::class, 'buyerCodes'])
            ->name('api.v1.buyer.codes');
    });

    /*
    |--------------------------------------------------------------------------
    | License Activation API (Public - License Key Auth)
    |--------------------------------------------------------------------------
    |
    | These endpoints are for license activation from software applications.
    | They use the license key itself as the authentication mechanism.
    | Rate limited to 5 requests per minute per IP to prevent abuse.
    |
    | Endpoints:
    | - POST /api/v1/license/activate - Activate a license
    | - POST /api/v1/license/deactivate - Deactivate a domain
    | - GET /api/v1/license/status - Check activation status
    | - GET /api/v1/license/check - Check if can be activated
    |
    | @see \App\Modules\Api\Http\Controllers\LicenseActivationController
    */
    Route::prefix('license')->middleware(['throttle:5,1'])->group(function () {
        // Activate a license key
        Route::post('/activate', [LicenseActivationController::class, 'activate'])
            ->name('api.v1.license.activate');
        
        // Deactivate a license for a specific domain
        Route::post('/deactivate', [LicenseActivationController::class, 'deactivate'])
            ->name('api.v1.license.deactivate');
        
        // Get activation status
        Route::get('/status', [LicenseActivationController::class, 'status'])
            ->name('api.v1.license.status');
        
        // Check if license can be activated
        Route::get('/check', [LicenseActivationController::class, 'check'])
            ->name('api.v1.license.check');
    });
});

/*
|--------------------------------------------------------------------------
| Web Routes (UI for API Token Management)
|--------------------------------------------------------------------------
|
| These routes are for the web interface where sellers can manage
| their API tokens. They use standard web session authentication.
|
*/
Route::middleware(['web', 'auth', 'verified'])->group(function () {
    // API Token Management UI
    Route::get('settings/api-tokens', [ApiTokenController::class, 'page'])
        ->name('settings.api-tokens');
    
    // API Token CRUD (for AJAX calls from the UI)
    Route::post('settings/api-tokens', [ApiTokenController::class, 'store'])
        ->name('settings.api-tokens.store');
    
    Route::delete('settings/api-tokens/{id}', [ApiTokenController::class, 'destroy'])
        ->name('settings.api-tokens.destroy');
});
