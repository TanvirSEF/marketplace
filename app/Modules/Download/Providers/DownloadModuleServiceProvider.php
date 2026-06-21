<?php

namespace App\Modules\Download\Providers;

use App\Modules\Download\Contracts\DownloadServiceInterface;
use App\Modules\Download\Services\DownloadService;
use Illuminate\Support\ServiceProvider;

class DownloadModuleServiceProvider extends ServiceProvider
{
    /**
     * Register bindings in the container.
     */
    public array $bindings = [
        DownloadServiceInterface::class => DownloadService::class,
    ];

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__.'/../routes.php');
    }
}
