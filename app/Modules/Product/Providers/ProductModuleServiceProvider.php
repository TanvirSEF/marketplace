<?php

namespace App\Modules\Product\Providers;

use App\Modules\Product\Contracts\CategoryRepositoryInterface;
use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\Product\Repositories\CategoryRepository;
use App\Modules\Product\Repositories\ProductRepository;
use Illuminate\Support\ServiceProvider;

class ProductModuleServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        // Bind repository interfaces to implementations
        $this->app->bind(ProductRepositoryInterface::class, ProductRepository::class);
        $this->app->bind(CategoryRepositoryInterface::class, CategoryRepository::class);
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
