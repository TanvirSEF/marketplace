<?php

namespace App\Modules\Core\Providers;

use App\Modules\Core\Console\GenerateSitemapCommand;
use App\Modules\Core\Contracts\AboutServiceInterface;
use App\Modules\Core\Contracts\DashboardServiceInterface;
use App\Modules\Core\Contracts\SitemapServiceInterface;
use App\Modules\Core\Services\AboutService;
use App\Modules\Core\Services\DashboardService;
use App\Modules\Core\Services\SitemapService;
use Illuminate\Support\ServiceProvider;

class CoreModuleServiceProvider extends ServiceProvider
{
    /**
     * Service bindings for dependency injection.
     */
    public array $bindings = [
        DashboardServiceInterface::class => DashboardService::class,
        AboutServiceInterface::class => AboutService::class,
        SitemapServiceInterface::class => SitemapService::class,
    ];

    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__.'/../routes.php');

        $this->commands([
            GenerateSitemapCommand::class,
        ]);
    }
}
