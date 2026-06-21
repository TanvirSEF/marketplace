<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Payment Node Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration for Dev Market acting as a Payment Node for Dev Pay.
    | When enabled, this app will accept HMAC-signed payment requests from
    | the Dev Pay hub and process them through real payment gateways.
    |
    */

    'enabled' => env('DEVNODE_ENABLED', false),

    'api_key' => env('DEVNODE_API_KEY'),

    'hub_sync_url' => env('DEVNODE_HUB_SYNC_URL', 'https://devpay.co/api/v1/sync-tracking'),

    'supported_gateways' => array_filter(
        explode(',', env('DEVNODE_SUPPORTED_GATEWAYS', 'stripe'))
    ),

    'currency' => env('DEVNODE_CURRENCY', env('WOMPI_CURRENCY', 'USD')),

    'hmac_header' => 'X-Dev-Signature',

    'log_channel' => env('DEVNODE_LOG_CHANNEL', 'stack'),

];
