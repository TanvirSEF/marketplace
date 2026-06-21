<?php

namespace App\Modules\Review\Providers;

use App\Modules\Review\Contracts\ReviewRepositoryInterface;
use App\Modules\Review\Repositories\ReviewRepository;
use Illuminate\Support\ServiceProvider;

class ReviewModuleServiceProvider extends ServiceProvider
{
    /**
     * All of the container bindings that should be registered.
     *
     * @var array
     */
    public array $bindings = [
        ReviewRepositoryInterface::class => ReviewRepository::class,
    ];

    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__.'/../routes.php');
    }
}
