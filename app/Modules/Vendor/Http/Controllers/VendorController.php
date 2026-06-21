<?php

namespace App\Modules\Vendor\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Vendor\Http\Requests\SellerApplicationRequest;
use App\Modules\Vendor\Services\VendorService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class VendorController extends Controller
{
    public function __construct(
        private readonly VendorService $vendorService
    ) {}

    /**
     * Display a listing of all approved sellers.
     */
    public function index(Request $request): Response
    {
        $perPage = 12;
        $sellers = $this->vendorService->getApprovedSellers($perPage);

        // Get seller IDs (user_ids)
        $sellerIds = $sellers->getCollection()->pluck('user_id')->toArray();

        // Get products count and stats per seller
        $productStats = DB::table('products')
            ->select('seller_id')
            ->selectRaw('COUNT(*) as products_count')
            ->selectRaw('SUM(total_sales) as total_sales')
            ->selectRaw('AVG(average_rating) as average_rating')
            ->whereIn('seller_id', $sellerIds)
            ->where('status', 'published')
            ->groupBy('seller_id')
            ->get()
            ->keyBy('seller_id');

        // Transform the sellers data for the frontend
        $sellers->getCollection()->transform(function ($profile) use ($productStats) {
            $stats = $productStats->get($profile->user_id);

            return [
                'id' => $profile->user_id,
                'display_name' => $profile->display_name,
                'company_name' => $profile->company_name,
                'bio' => $profile->bio,
                'avatar_url' => $profile->user->avatar_url ?? null,
                'name' => $profile->user->name,
                'created_at' => $profile->created_at->toIso8601String(),
                'products_count' => $stats->products_count ?? 0,
                'total_sales' => $stats->total_sales ?? 0,
                'average_rating' => round($stats->average_rating ?? 0, 1),
            ];
        });

        return Inertia::render('sellers/index', [
            'sellers' => $sellers,
        ]);
    }

    /**
     * Show the become a seller page.
     */
    public function create(Request $request)
    {
        // Check if user already has a seller profile
        $existingProfile = $this->vendorService->getSellerProfile($request->user()->id);

        if ($existingProfile) {
            // Redirect to dashboard if already a seller
            if ($existingProfile->isApproved()) {
                return Inertia::location(route('seller.dashboard'));
            }

            // Show application status if pending/rejected
            return Inertia::render('vendor/application-status', [
                'profile' => $existingProfile,
            ]);
        }

        return Inertia::render('vendor/apply', [
            'user' => $request->user(),
        ]);
    }

    /**
     * Submit seller application.
     */
    public function store(SellerApplicationRequest $request)
    {
        try {
            $profile = $this->vendorService->submitApplication(
                $request->user(),
                $request->validated()
            );

            return response()->json([
                'success' => true,
                'message' => 'Your seller application has been submitted successfully.',
                'data' => [
                    'profile_id' => $profile->id,
                    'status' => $profile->status,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Show seller dashboard.
     */
    public function dashboard(Request $request): Response|\Illuminate\Http\RedirectResponse
    {
        $profile = $this->vendorService->getSellerProfile($request->user()->id);

        if (!$profile || !$profile->isApproved()) {
            // Redirect to become a seller page if no profile exists
            if (!$profile) {
                return redirect()->route('seller.apply')
                    ->with('info', 'Please complete your seller application to access the seller dashboard.');
            }
            
            // Redirect to general dashboard with status message if profile exists but not approved
            return redirect()->route('dashboard')
                ->with('warning', 'Your seller application is currently ' . $profile->status . '. You will be able to access the seller dashboard once your application is approved.');
        }

        $metrics = $this->vendorService->getDashboardMetrics($profile);

        return Inertia::render('vendor/dashboard', [
            'profile' => $profile,
            'metrics' => $metrics,
        ]);
    }

    /**
     * Show seller profile settings.
     */
    public function edit(Request $request): Response
    {
        $profile = $this->vendorService->getSellerProfile($request->user()->id);

        if (!$profile) {
            abort(404, 'Seller profile not found.');
        }

        return Inertia::render('vendor/edit', [
            'profile' => $profile,
        ]);
    }

    /**
     * Update seller profile.
     */
    public function update(Request $request)
    {
        $profile = $this->vendorService->getSellerProfile($request->user()->id);

        if (!$profile) {
            return response()->json([
                'success' => false,
                'message' => 'Seller profile not found.',
            ], 404);
        }

        $validated = $request->validate([
            'display_name' => ['nullable', 'string', 'max:255'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'website' => ['nullable', 'url', 'max:255'],
        ]);

        try {
            $this->vendorService->updateProfile($profile, $validated);

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get seller status.
     */
    public function status(Request $request)
    {
        $profile = $this->vendorService->getSellerProfile($request->user()->id);

        return response()->json([
            'success' => true,
            'data' => [
                'has_profile' => $profile !== null,
                'is_approved' => $profile ? $profile->isApproved() : false,
                'status' => $profile?->status,
                'profile' => $profile,
            ],
        ]);
    }

    /**
     * Show public seller profile.
     * The ID parameter is the user_id (seller_id in products table).
     */
    public function show(int $id): Response
    {
        // Find seller profile by user_id (which is what product.seller.id contains)
        $profile = $this->vendorService->getSellerProfile($id);

        if (!$profile || !$profile->isApproved()) {
            abort(404, 'Seller not found.');
        }

        // Get seller's products
        $products = $this->vendorService->getSellerProducts($profile);

        return Inertia::render('sellers/show', [
            'seller' => [
                'id' => $profile->id,
                'user_id' => $profile->user_id,
                'display_name' => $profile->display_name,
                'company_name' => $profile->company_name,
                'bio' => $profile->bio,
                'website' => $profile->website,
                'avatar_url' => $profile->user->avatar_url,
                'name' => $profile->user->name,
                'created_at' => $profile->created_at,
            ],
            'products' => $products,
        ]);
    }
}
