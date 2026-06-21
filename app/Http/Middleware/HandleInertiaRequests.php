<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $sellerProfile = null;

        // Load seller profile if user is authenticated
        if ($user) {
            $sellerProfile = \App\Modules\Vendor\Models\SellerProfile::where('user_id', $user->id)->first();
            $user->load('roles');
        }

        // Get dashboard mode from session (only for verified sellers)
        $dashboardMode = null;
        if ($user && $sellerProfile && $sellerProfile->isApproved()) {
            $dashboardMode = $request->session()->get('dashboard_mode', 'buyer');
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? $user->toArray() : null,
                'seller' => $sellerProfile ? [
                    'has_profile' => true,
                    'is_approved' => $sellerProfile->isApproved(),
                    'status' => $sellerProfile->status,
                    'profile' => $sellerProfile,
                ] : [
                    'has_profile' => false,
                    'is_approved' => false,
                    'status' => null,
                    'profile' => null,
                ],
            ],
            'dashboardMode' => $dashboardMode,
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'info' => $request->session()->get('info'),
                'warning' => $request->session()->get('warning'),
                'token' => $request->session()->get('token'),
            ],
        ];
    }
}
