<?php

use App\Modules\Installer\Http\Controllers\InstallController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'installed'])->prefix('install')->group(function () {
    Route::get('/', [InstallController::class, 'index'])->name('install.index');
    Route::get('/requirements', [InstallController::class, 'requirements'])->name('install.requirements');
    Route::get('/database', [InstallController::class, 'database'])->name('install.database');
    Route::post('/database/test', [InstallController::class, 'testDatabase'])->name('install.database.test');
    Route::post('/database/save', [InstallController::class, 'saveDatabase'])->name('install.database.save');
    Route::post('/database/skip', [InstallController::class, 'skipDatabase'])->name('install.database.skip');
    Route::get('/admin', [InstallController::class, 'admin'])->name('install.admin');
    Route::post('/admin', [InstallController::class, 'storeAdmin'])->name('install.admin.store');
    Route::get('/finalize', [InstallController::class, 'finalize'])->name('install.finalize');
    Route::post('/finalize', [InstallController::class, 'complete'])->name('install.complete');
});
