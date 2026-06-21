<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Platform Commission Settings
    |--------------------------------------------------------------------------
    |
    | These settings control how the platform calculates and deducts
    | commission from seller earnings.
    |
    */

    'commission' => [
        // Enable or disable platform commission
        'enabled' => env('PLATFORM_COMMISSION_ENABLED', true),

        // Commission percentage (e.g., 30 = 30%)
        'percentage' => env('PLATFORM_COMMISSION_PERCENTAGE', 30),

        // Minimum commission amount per transaction
        'minimum_amount' => env('PLATFORM_COMMISSION_MINIMUM', 0.50),
    ],

    /*
    |--------------------------------------------------------------------------
    | Payout Settings
    |--------------------------------------------------------------------------
    |
    | These settings control seller payouts and withdrawals.
    |
    */

    'payout' => [
        // Default currency for payouts
        'currency' => env('PLATFORM_PAYOUT_CURRENCY', 'USD'),

        // Minimum payout amount (admin initiated)
        'minimum_amount' => env('PLATFORM_PAYOUT_MINIMUM', 10.00),

        // Minimum withdrawal amount (seller initiated)
        'minimum_withdrawal' => env('PLATFORM_PAYOUT_MINIMUM_WITHDRAWAL', 10.00),

        // Payout schedule (manual, weekly, biweekly, monthly)
        'schedule' => env('PLATFORM_PAYOUT_SCHEDULE', 'manual'),

        // Auto-approve seller withdrawals
        'auto_approve' => env('PLATFORM_PAYOUT_AUTO_APPROVE', false),

        // Number of days after payment before seller earnings become withdrawable.
        // This protects the platform against chargebacks and disputes.
        'clearing_days' => env('PLATFORM_PAYOUT_CLEARING_DAYS', 14),
    ],
];
