<?php

use App\Modules\Download\Http\Controllers\DownloadController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth'])->group(function () {
    // Generate download URL
    Route::post('/order-items/{orderItem}/download', [DownloadController::class, 'generateUrl'])
        ->name('download.generate-url');

    // Download statistics
    Route::get('/order-items/{orderItem}/download-stats', [DownloadController::class, 'getStats'])
        ->name('download.stats');

    // Actual file download (signed URL)
    Route::get('/order-items/{orderItem}/files/{productFile}/download', [DownloadController::class, 'downloadFile'])
        ->name('download.file');
});
