<?php

use App\Modules\Admin\Http\Controllers\AdminController;
use App\Modules\Admin\Http\Controllers\BlogManagementController;
use App\Modules\Admin\Http\Controllers\CategoryManagementController;
use App\Modules\Admin\Http\Controllers\EventManagementController;
use App\Modules\Admin\Http\Controllers\Ga4AnalyticsController;
use App\Modules\Admin\Http\Controllers\GtmSettingController;
use App\Modules\Admin\Http\Controllers\MediaManagementController;
use App\Modules\Admin\Http\Controllers\PayoutManagementController;
use App\Modules\Admin\Http\Controllers\ProductApprovalController;
use App\Modules\Admin\Http\Controllers\SellerApprovalController;
use App\Modules\Admin\Http\Controllers\SettingsController;
use App\Modules\Admin\Http\Controllers\SuccessStoryManagementController;
use App\Modules\Admin\Http\Controllers\UserManagementController;
use Illuminate\Support\Facades\Route;

// Admin Routes - Protected by auth, verified, and admin role middleware
Route::middleware(['web', 'auth', 'verified', 'role:admin'])
    ->prefix('admin')
    ->group(function () {
        // Dashboard
        Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('admin.dashboard');
        Route::get('/sales', [AdminController::class, 'sales'])->name('admin.sales');
        Route::get('/sales/orders', [AdminController::class, 'salesOrders'])->name('admin.sales.orders');
        Route::get('/metrics/overview', [AdminController::class, 'metrics'])->name('admin.metrics.overview');

        // Seller Management
        Route::get('/sellers', [SellerApprovalController::class, 'index'])->name('admin.sellers.index');
        Route::get('/sellers/pending', [SellerApprovalController::class, 'pending'])->name('admin.sellers.pending');
        Route::get('/sellers/suspended', [SellerApprovalController::class, 'suspended'])->name('admin.sellers.suspended');
        Route::get('/sellers/rejected', [SellerApprovalController::class, 'rejected'])->name('admin.sellers.rejected');

        // Product Management
        Route::get('/products', [ProductApprovalController::class, 'index'])->name('admin.products.index');
        Route::get('/products/pending', [ProductApprovalController::class, 'pending'])->name('admin.products.pending');

        // User Management
        Route::get('/users', [UserManagementController::class, 'index'])->name('admin.users.index');

        // Payout Management
        Route::get('/payouts', [PayoutManagementController::class, 'index'])->name('admin.payouts.index');
        Route::get('/payouts/pending', [PayoutManagementController::class, 'pending'])->name('admin.payouts.pending');

        // Settings
        Route::get('/settings', [SettingsController::class, 'index'])->name('admin.settings.index');

        // GA4 Analytics
        Route::get('/analytics', [Ga4AnalyticsController::class, 'index'])->name('admin.analytics.index');

        // Categories Management
        Route::get('/categories', [CategoryManagementController::class, 'index'])->name('admin.categories.index');

        // Blog Management
        Route::get('/blog', [BlogManagementController::class, 'index'])->name('admin.blog.index');
        Route::get('/blog/create', [BlogManagementController::class, 'create'])->name('admin.blog.create');
        Route::get('/blog/{post}/edit', [BlogManagementController::class, 'edit'])->name('admin.blog.edit');
        Route::get('/blog/categories', [BlogManagementController::class, 'categories'])->name('admin.blog.categories');

        // Success Stories Management
        Route::get('/success-stories', [SuccessStoryManagementController::class, 'index'])->name('admin.success-stories.index');
        Route::get('/success-stories/create', [SuccessStoryManagementController::class, 'create'])->name('admin.success-stories.create');
        Route::get('/success-stories/{story}/edit', [SuccessStoryManagementController::class, 'edit'])->name('admin.success-stories.edit');

        // Events Management
        Route::get('/events', [EventManagementController::class, 'index'])->name('admin.events.index');
        Route::get('/events/create', [EventManagementController::class, 'create'])->name('admin.events.create');
        Route::get('/events/categories', [EventManagementController::class, 'categories'])->name('admin.events.categories');
        Route::get('/events/{event}', [EventManagementController::class, 'show'])->name('admin.events.show');
        Route::get('/events/{event}/edit', [EventManagementController::class, 'edit'])->name('admin.events.edit');

        // Media Management
        Route::get('/media', [MediaManagementController::class, 'index'])->name('admin.media.index');
        Route::get('/media/create', [MediaManagementController::class, 'create'])->name('admin.media.create');
        Route::get('/media/categories', [MediaManagementController::class, 'categories'])->name('admin.media.categories');
        Route::get('/media/{media}/edit', [MediaManagementController::class, 'edit'])->name('admin.media.edit');
    });

// Admin API Routes
Route::middleware(['web', 'auth', 'verified', 'role:admin', 'throttle:'.env('ADMIN_API_RATE_LIMIT', 120).','.env('ADMIN_API_RATE_DECAY', 60)])
    ->prefix('api/admin')
    ->group(function () {
        // Seller Management API
        Route::patch('/sellers/{profile}/approve', [SellerApprovalController::class, 'approve'])->name('api.admin.sellers.approve');
        Route::patch('/sellers/{profile}/reject', [SellerApprovalController::class, 'reject'])->name('api.admin.sellers.reject');
        Route::patch('/sellers/{profile}/suspend', [SellerApprovalController::class, 'suspend'])->name('api.admin.sellers.suspend');

        // Product Management API
        Route::patch('/products/{product}/approve', [ProductApprovalController::class, 'approve'])->name('api.admin.products.approve');
        Route::patch('/products/{product}/reject', [ProductApprovalController::class, 'reject'])->name('api.admin.products.reject');
        Route::patch('/products/{product}/suspend', [ProductApprovalController::class, 'suspend'])->name('api.admin.products.suspend');
        Route::patch('/products/{product}/reactivate', [ProductApprovalController::class, 'reactivate'])->name('api.admin.products.reactivate');
        Route::delete('/products/{product}', [ProductApprovalController::class, 'destroy'])->name('api.admin.products.destroy');

        // User Management API
        Route::patch('/users/{user}/status', [UserManagementController::class, 'updateStatus'])->name('api.admin.users.status');
        Route::delete('/users/{user}', [UserManagementController::class, 'destroy'])->name('api.admin.users.destroy');

        // Payout Management API
        Route::get('/payouts/statistics', [PayoutManagementController::class, 'statistics'])->name('api.admin.payouts.statistics');
        Route::post('/payouts', [PayoutManagementController::class, 'store'])->name('api.admin.payouts.store');
        Route::patch('/payouts/{payout}/process', [PayoutManagementController::class, 'process'])->name('api.admin.payouts.process');
        Route::patch('/payouts/{payout}/complete', [PayoutManagementController::class, 'complete'])->name('api.admin.payouts.complete');
        Route::patch('/payouts/{payout}/fail', [PayoutManagementController::class, 'fail'])->name('api.admin.payouts.fail');

        // Settings API
        Route::post('/settings/smtp', [SettingsController::class, 'updateSmtp'])->name('api.admin.settings.smtp');
        Route::post('/settings/payment', [SettingsController::class, 'updatePayment'])->name('api.admin.settings.payment');
        Route::post('/settings/smtp/test', [SettingsController::class, 'testSmtp'])->name('api.admin.settings.smtp.test');

        // Blog Management API
        Route::post('/blog', [BlogManagementController::class, 'store'])->name('api.admin.blog.store');
        Route::put('/blog/{post}', [BlogManagementController::class, 'update'])->name('api.admin.blog.update');
        Route::delete('/blog/{post}', [BlogManagementController::class, 'destroy'])->name('api.admin.blog.destroy');
        Route::patch('/blog/{post}/featured', [BlogManagementController::class, 'toggleFeatured'])->name('api.admin.blog.featured');
        Route::post('/blog/categories', [BlogManagementController::class, 'storeCategory'])->name('api.admin.blog.categories.store');
        Route::put('/blog/categories/{category}', [BlogManagementController::class, 'updateCategory'])->name('api.admin.blog.categories.update');
        Route::delete('/blog/categories/{category}', [BlogManagementController::class, 'destroyCategory'])->name('api.admin.blog.categories.destroy');

        // Success Stories Management API
        Route::post('/success-stories', [SuccessStoryManagementController::class, 'store'])->name('api.admin.success-stories.store');
        Route::put('/success-stories/{story}', [SuccessStoryManagementController::class, 'update'])->name('api.admin.success-stories.update');
        Route::delete('/success-stories/{story}', [SuccessStoryManagementController::class, 'destroy'])->name('api.admin.success-stories.destroy');
        Route::patch('/success-stories/{story}/approve', [SuccessStoryManagementController::class, 'approve'])->name('api.admin.success-stories.approve');
        Route::patch('/success-stories/{story}/reject', [SuccessStoryManagementController::class, 'reject'])->name('api.admin.success-stories.reject');
        Route::patch('/success-stories/{story}/featured', [SuccessStoryManagementController::class, 'toggleFeatured'])->name('api.admin.success-stories.featured');

        // Events Management API
        Route::post('/events', [EventManagementController::class, 'store'])->name('api.admin.events.store');
        Route::put('/events/{event}', [EventManagementController::class, 'update'])->name('api.admin.events.update');
        Route::delete('/events/{event}', [EventManagementController::class, 'destroy'])->name('api.admin.events.destroy');
        Route::patch('/events/{event}/featured', [EventManagementController::class, 'toggleFeatured'])->name('api.admin.events.featured');
        Route::patch('/events/{event}/cancel', [EventManagementController::class, 'cancel'])->name('api.admin.events.cancel');
        Route::post('/events/categories', [EventManagementController::class, 'storeCategory'])->name('api.admin.events.categories.store');
        Route::put('/events/categories/{category}', [EventManagementController::class, 'updateCategory'])->name('api.admin.events.categories.update');
        Route::delete('/events/categories/{category}', [EventManagementController::class, 'destroyCategory'])->name('api.admin.events.categories.destroy');

        // Media Management API
        Route::post('/media', [MediaManagementController::class, 'store'])->name('api.admin.media.store');
        Route::put('/media/{media}', [MediaManagementController::class, 'update'])->name('api.admin.media.update');
        Route::delete('/media/{media}', [MediaManagementController::class, 'destroy'])->name('api.admin.media.destroy');
        Route::delete('/media/bulk', [MediaManagementController::class, 'bulkDelete'])->name('api.admin.media.bulk-delete');
        Route::patch('/media/{media}/featured', [MediaManagementController::class, 'toggleFeatured'])->name('api.admin.media.featured');
        Route::patch('/media/{media}/visibility', [MediaManagementController::class, 'toggleVisibility'])->name('api.admin.media.visibility');
        Route::post('/media/categories', [MediaManagementController::class, 'storeCategory'])->name('api.admin.media.categories.store');
        Route::put('/media/categories/{category}', [MediaManagementController::class, 'updateCategory'])->name('api.admin.media.categories.update');
        Route::delete('/media/categories/{category}', [MediaManagementController::class, 'destroyCategory'])->name('api.admin.media.categories.destroy');

        // Categories Management API
        Route::post('/categories', [CategoryManagementController::class, 'store'])->name('api.admin.categories.store');
        Route::put('/categories/{category}', [CategoryManagementController::class, 'update'])->name('api.admin.categories.update');
        Route::delete('/categories/{category}', [CategoryManagementController::class, 'destroy'])->name('api.admin.categories.destroy');

        // GTM Settings API
        Route::get('/settings/gtm', [GtmSettingController::class, 'show'])->name('api.admin.settings.gtm.show');
        Route::put('/settings/gtm', [GtmSettingController::class, 'update'])->name('api.admin.settings.gtm.update');

        // GA4 Analytics API
        Route::get('/analytics/summary', [Ga4AnalyticsController::class, 'summary'])->name('api.admin.analytics.summary');

        // Sales Order Detail API
        Route::get('/sales/{order}', function (\App\Modules\Order\Models\Order $order) {
            $order->load(['user', 'items' => fn ($q) => $q->select('id', 'order_id', 'product_title', 'quantity', 'subtotal', 'seller_name')]);
            return response()->json([
                'items' => $order->items->map(fn ($item) => [
                    'id' => $item->id,
                    'product_title' => $item->product_title,
                    'quantity' => $item->quantity,
                    'subtotal' => round((float) $item->subtotal, 2),
                    'seller_name' => $item->seller_name,
                ]),
            ]);
        })->name('api.admin.sales.show');
    });
