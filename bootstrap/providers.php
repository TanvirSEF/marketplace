<?php

return [
    App\Providers\AppServiceProvider::class,

    // Module Service Providers
    App\Modules\Api\Providers\ApiModuleServiceProvider::class,
    App\Modules\Auth\Providers\AuthModuleServiceProvider::class,
    App\Modules\Core\Providers\CoreModuleServiceProvider::class,
    App\Modules\Download\Providers\DownloadModuleServiceProvider::class,
    App\Modules\Order\Providers\OrderModuleServiceProvider::class,
    App\Modules\Product\Providers\ProductModuleServiceProvider::class,
    App\Modules\Review\Providers\ReviewModuleServiceProvider::class,
    App\Modules\User\Providers\UserModuleServiceProvider::class,
    App\Modules\Vendor\Providers\VendorModuleServiceProvider::class,
    App\Modules\Admin\Providers\AdminModuleServiceProvider::class,
    App\Modules\PaymentNode\Providers\PaymentNodeModuleServiceProvider::class,
    App\Modules\Installer\Providers\InstallerModuleServiceProvider::class,
];
