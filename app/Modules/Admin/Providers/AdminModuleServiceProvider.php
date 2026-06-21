<?php

namespace App\Modules\Admin\Providers;

use App\Modules\Admin\Contracts\AdminAnalyticsServiceInterface;
use App\Modules\Admin\Contracts\Ga4AnalyticsServiceInterface;
use App\Modules\Admin\Services\AdminAnalyticsService;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\Admin\Services\Ga4AnalyticsService;
use Illuminate\Support\ServiceProvider;

class AdminModuleServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        // Bind the admin analytics service interface to implementation
        $this->app->bind(AdminAnalyticsServiceInterface::class, AdminAnalyticsService::class);

        $this->app->singleton(Ga4AnalyticsServiceInterface::class, fn () => new Ga4AnalyticsService);

        // Register the AuditLogService as a singleton
        $this->app->singleton(AuditLogService::class);
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        // Load admin module routes
        $this->loadRoutesFrom(__DIR__.'/../routes.php');
    }
}
