<?php

namespace App\Modules\Vendor\Providers;

use App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface;
use App\Modules\Vendor\Contracts\VendorPayoutRepositoryInterface;
use App\Modules\Vendor\Contracts\VendorRepositoryInterface;
use App\Modules\Vendor\Repositories\SellerPaymentRepository;
use App\Modules\Vendor\Repositories\VendorPayoutRepository;
use App\Modules\Vendor\Repositories\VendorRepository;
use Illuminate\Support\ServiceProvider;

class VendorModuleServiceProvider extends ServiceProvider
{
    /**
     * Register bindings in the container.
     */
    public array $bindings = [
        VendorRepositoryInterface::class => VendorRepository::class,
        VendorPayoutRepositoryInterface::class => VendorPayoutRepository::class,
        SellerPaymentRepositoryInterface::class => SellerPaymentRepository::class,
    ];

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__.'/../routes.php');
    }
}
