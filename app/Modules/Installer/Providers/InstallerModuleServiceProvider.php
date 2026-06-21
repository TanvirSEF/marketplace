<?php

namespace App\Modules\Installer\Providers;

use App\Modules\Installer\Http\Middleware\RedirectIfInstalled;
use Illuminate\Support\ServiceProvider;

class InstallerModuleServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__.'/../routes.php');

        $this->app['router']->aliasMiddleware('installed', RedirectIfInstalled::class);
    }
}
