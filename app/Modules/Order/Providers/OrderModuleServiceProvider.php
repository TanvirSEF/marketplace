<?php

namespace App\Modules\Order\Providers;

use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Order\Repositories\OrderRepository;
use Illuminate\Support\ServiceProvider;

class OrderModuleServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        // Bind repository interfaces to implementations
        $this->app->bind(OrderRepositoryInterface::class, OrderRepository::class);
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        // Load routes
        $this->loadRoutesFrom(__DIR__ . '/../routes.php');

        // Load migrations
        $this->loadMigrationsFrom(__DIR__ . '/../../../database/migrations');
    }
}
