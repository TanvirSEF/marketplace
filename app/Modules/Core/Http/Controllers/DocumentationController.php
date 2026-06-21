<?php

namespace App\Modules\Core\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class DocumentationController
{
    /**
     * Display the documentation index page.
     */
    public function index(): Response
    {
        return Inertia::render('documentation');
    }

    /**
     * Display the welcome documentation page.
     */
    public function welcome(): Response
    {
        return Inertia::render('docs/welcome');
    }

    /**
     * Display the account documentation page.
     */
    public function account(): Response
    {
        return Inertia::render('docs/account');
    }

    /**
     * Display the navigation documentation page.
     */
    public function navigation(): Response
    {
        return Inertia::render('docs/navigation');
    }

    /**
     * Display the product types documentation page.
     */
    public function productTypes(): Response
    {
        return Inertia::render('docs/product-types');
    }

    /**
     * Display the browse documentation page.
     */
    public function browse(): Response
    {
        return Inertia::render('docs/browse');
    }

    /**
     * Display the purchase documentation page.
     */
    public function purchase(): Response
    {
        return Inertia::render('docs/purchase');
    }

    /**
     * Display the download documentation page.
     */
    public function download(): Response
    {
        return Inertia::render('docs/download');
    }

    /**
     * Display the licenses documentation page.
     */
    public function licenses(): Response
    {
        return Inertia::render('docs/licenses');
    }

    /**
     * Display the become seller documentation page.
     */
    public function becomeSeller(): Response
    {
        return Inertia::render('docs/become-seller');
    }

    /**
     * Display the submission guidelines documentation page.
     */
    public function submission(): Response
    {
        return Inertia::render('docs/submission');
    }

    /**
     * Display the pricing documentation page.
     */
    public function pricing(): Response
    {
        return Inertia::render('docs/pricing');
    }

    /**
     * Display the sales documentation page.
     */
    public function sales(): Response
    {
        return Inertia::render('docs/sales');
    }

    /**
     * Display the API overview documentation page.
     */
    public function apiOverview(): Response
    {
        return Inertia::render('docs/api/overview');
    }

    /**
     * Display the API authentication documentation page.
     */
    public function apiAuth(): Response
    {
        return Inertia::render('docs/api/auth');
    }

    /**
     * Display the REST API reference documentation page.
     */
    public function apiRest(): Response
    {
        return Inertia::render('docs/api/rest');
    }

    /**
     * Display the webhooks documentation page.
     */
    public function apiWebhooks(): Response
    {
        return Inertia::render('docs/api/webhooks');
    }

    /**
     * Display the purchase verification API documentation page.
     */
    public function apiPurchaseVerification(): Response
    {
        return Inertia::render('docs/api/purchase-verification');
    }

    /**
     * Display the license activation API documentation page.
     */
    public function apiLicenseActivation(): Response
    {
        return Inertia::render('docs/api/license-activation');
    }
}
