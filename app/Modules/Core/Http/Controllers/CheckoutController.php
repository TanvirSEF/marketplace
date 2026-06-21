<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function index(Request $request): Response
    {
        $stripeEnabled = env('STRIPE_ENABLED', true);
        $wompiEnabled = env('WOMPI_ENABLED', false);
        $currency = config('marketplace.currency', 'USD');

        $gateways = [];

        if ($stripeEnabled) {
            $gateways[] = [
                'id' => 'stripe',
                'name' => 'Stripe',
                'description' => 'Pay securely with credit or debit card via Stripe.',
            ];
        }

        if ($wompiEnabled) {
            $gateways[] = [
                'id' => 'wompi',
                'name' => 'Wompi',
                'description' => 'Pay securely via Wompi.',
            ];
        }

        return Inertia::render('checkout', [
            'paymentConfig' => [
                'gateways' => $gateways,
                'currency' => $currency,
                'default_gateway' => ! empty($gateways) ? $gateways[0]['id'] : null,
            ],
        ]);
    }
}
