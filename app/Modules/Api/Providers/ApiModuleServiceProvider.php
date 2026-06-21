<?php

namespace App\Modules\Api\Providers;

use App\Modules\Api\Contracts\LicenseActivationRepositoryInterface;
use App\Modules\Api\Contracts\LicenseActivationServiceInterface;
use App\Modules\Api\Contracts\PurchaseVerificationRepositoryInterface;
use App\Modules\Api\Contracts\PurchaseVerificationServiceInterface;
use App\Modules\Api\Repositories\LicenseActivationRepository;
use App\Modules\Api\Repositories\PurchaseVerificationRepository;
use App\Modules\Api\Services\LicenseActivationService;
use App\Modules\Api\Services\PurchaseVerificationService;
use Illuminate\Support\ServiceProvider;

class ApiModuleServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        // Bind Purchase Verification interfaces to implementations
        $this->app->bind(
            PurchaseVerificationRepositoryInterface::class,
            PurchaseVerificationRepository::class
        );

        $this->app->bind(
            PurchaseVerificationServiceInterface::class,
            PurchaseVerificationService::class
        );

        // Bind License Activation interfaces to implementations
        $this->app->bind(
            LicenseActivationRepositoryInterface::class,
            LicenseActivationRepository::class
        );

        $this->app->bind(
            LicenseActivationServiceInterface::class,
            LicenseActivationService::class
        );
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
