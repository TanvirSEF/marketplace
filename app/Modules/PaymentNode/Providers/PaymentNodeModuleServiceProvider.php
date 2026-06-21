<?php

namespace App\Modules\PaymentNode\Providers;

use App\Modules\PaymentNode\Contracts\NodePaymentRepositoryInterface;
use App\Modules\PaymentNode\Repositories\NodePaymentRepository;
use Illuminate\Support\ServiceProvider;
use Stripe\StripeClient;

class PaymentNodeModuleServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(
            NodePaymentRepositoryInterface::class,
            NodePaymentRepository::class
        );

        $this->app->singleton(StripeClient::class, function ($app) {
            $secret = config('services.stripe.secret');
            return $secret ? new StripeClient($secret) : null;
        });
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__ . '/../routes.php');

        $this->loadMigrationsFrom(
            __DIR__ . '/../../../database/migrations'
        );
    }
}
