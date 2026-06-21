<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

// API Version 1 Routes
Route::prefix('v1')
    ->middleware('throttle:' . env('API_RATE_LIMIT', 60) . ',' . env('API_RATE_DECAY', 60))
    ->group(function () {
        // Module routes will be loaded here
        // Each module should define its API routes in a separate file

        // Health check endpoint
        Route::get('/health', function () {
            return response()->json([
                'status' => 'ok',
                'version' => '1.0.0',
                'timestamp' => now()->toIso8601String(),
            ]);
        })->name('api.v1.health');
    });
