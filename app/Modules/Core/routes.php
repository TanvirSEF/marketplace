<?php

use App\Modules\Core\Http\Controllers\AboutController;
use App\Modules\Core\Http\Controllers\AppearanceController;
use App\Modules\Core\Http\Controllers\CheckoutController;
use App\Modules\Core\Http\Controllers\CommunityController;
use App\Modules\Core\Http\Controllers\CookiePolicyController;
use App\Modules\Core\Http\Controllers\DashboardController;
use App\Modules\Core\Http\Controllers\DashboardModeController;
use App\Modules\Core\Http\Controllers\DocumentationController;
use App\Modules\Core\Http\Controllers\PressController;
use App\Modules\Core\Http\Controllers\PrivacyPolicyController;
use App\Modules\Core\Http\Controllers\RobotsTxtController;
use App\Modules\Core\Http\Controllers\SitemapController;
use App\Modules\Core\Http\Controllers\SupportController;
use App\Modules\Core\Http\Controllers\TermsOfServiceController;
use Illuminate\Support\Facades\Route;

// SEO routes
Route::get('sitemap.xml', [SitemapController::class, 'index'])->name('sitemap');
Route::get('sitemap-pages.xml', [SitemapController::class, 'pages'])->name('sitemap.pages');
Route::get('sitemap-products.xml', [SitemapController::class, 'products'])->name('sitemap.products');
Route::get('sitemap-products-{page}.xml', [SitemapController::class, 'productsPage'])->name('sitemap.products.page')->whereNumber('page');
Route::get('sitemap-categories.xml', [SitemapController::class, 'categories'])->name('sitemap.categories');
Route::get('sitemap-blog.xml', [SitemapController::class, 'blog'])->name('sitemap.blog');
Route::get('sitemap-sellers.xml', [SitemapController::class, 'sellers'])->name('sitemap.sellers');
Route::get('robots.txt', RobotsTxtController::class)->name('robots');

// Public routes
Route::get('about', [AboutController::class, 'index'])->name('about');
Route::get('press', [PressController::class, 'index'])->name('press');
Route::get('press/{id}', [PressController::class, 'show'])->name('press.show');
Route::get('terms', [TermsOfServiceController::class, 'index'])->name('terms');
Route::get('privacy', [PrivacyPolicyController::class, 'index'])->name('privacy');
Route::get('cookie-policy', [CookiePolicyController::class, 'index'])->name('cookie-policy');

// Support & Help routes
Route::get('help', [SupportController::class, 'helpCenter'])->name('help');
Route::post('help/contact', [SupportController::class, 'submitHelpContact'])->name('help.contact');
Route::get('support', [SupportController::class, 'contactSupport'])->name('support');
Route::post('support/ticket', [SupportController::class, 'submitTicket'])->name('support.ticket');
Route::get('refund-policy', [SupportController::class, 'refundPolicy'])->name('refund-policy');
Route::get('faqs', [SupportController::class, 'faqs'])->name('faqs');

// Documentation routes
Route::get('docs', [DocumentationController::class, 'index'])->name('docs');
Route::get('docs/welcome', [DocumentationController::class, 'welcome'])->name('docs.welcome');
Route::get('docs/account', [DocumentationController::class, 'account'])->name('docs.account');
Route::get('docs/navigation', [DocumentationController::class, 'navigation'])->name('docs.navigation');
Route::get('docs/product-types', [DocumentationController::class, 'productTypes'])->name('docs.product-types');
Route::get('docs/browse', [DocumentationController::class, 'browse'])->name('docs.browse');
Route::get('docs/purchase', [DocumentationController::class, 'purchase'])->name('docs.purchase');
Route::get('docs/download', [DocumentationController::class, 'download'])->name('docs.download');
Route::get('docs/licenses', [DocumentationController::class, 'licenses'])->name('docs.licenses');
Route::get('docs/become-seller', [DocumentationController::class, 'becomeSeller'])->name('docs.become-seller');
Route::get('docs/submission', [DocumentationController::class, 'submission'])->name('docs.submission');
Route::get('docs/pricing', [DocumentationController::class, 'pricing'])->name('docs.pricing');
Route::get('docs/sales', [DocumentationController::class, 'sales'])->name('docs.sales');

// API Documentation routes
Route::get('docs/api/overview', [DocumentationController::class, 'apiOverview'])->name('docs.api.overview');
Route::get('docs/api/auth', [DocumentationController::class, 'apiAuth'])->name('docs.api.auth');
Route::get('docs/api/purchase-verification', [DocumentationController::class, 'apiPurchaseVerification'])->name('docs.api.purchase-verification');
Route::get('docs/api/license-activation', [DocumentationController::class, 'apiLicenseActivation'])->name('docs.api.license-activation');
Route::get('docs/api/rest', [DocumentationController::class, 'apiRest'])->name('docs.api.rest');
Route::get('docs/api/webhooks', [DocumentationController::class, 'apiWebhooks'])->name('docs.api.webhooks');

// Community routes
Route::get('blog', [CommunityController::class, 'blog'])->name('blog');
Route::get('blog/{slug}', [CommunityController::class, 'blogShow'])->name('blog.show');
Route::get('forum', [CommunityController::class, 'forum'])->name('forum');
Route::get('guidelines', [CommunityController::class, 'guidelines'])->name('guidelines');
Route::get('success-stories', [CommunityController::class, 'successStories'])->name('success-stories');
Route::get('events', [CommunityController::class, 'events'])->name('events');

// Authenticated routes
Route::middleware(['web', 'auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::post('dashboard/mode', [DashboardModeController::class, 'update'])->name('dashboard.mode.update');
    Route::get('dashboard/mode', [DashboardModeController::class, 'show'])->name('dashboard.mode.show');
    Route::get('settings/appearance', [AppearanceController::class, 'edit'])->name('appearance.edit');
    Route::get('checkout', [CheckoutController::class, 'index'])->name('checkout');
});

// Settings redirect
Route::middleware(['web', 'auth'])->group(function () {
    Route::redirect('settings', '/settings/profile');
});
