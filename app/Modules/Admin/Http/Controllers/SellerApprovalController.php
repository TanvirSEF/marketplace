<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Http\Requests\ApproveSellerRequest;
use App\Modules\Admin\Http\Requests\RejectSellerRequest;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\Vendor\Models\SellerProfile;
use App\Modules\Vendor\Services\VendorService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SellerApprovalController extends Controller
{
    public function __construct(
        private readonly VendorService $vendorService,
        private readonly AuditLogService $auditLogService
    ) {}

    /**
     * List all sellers.
     */
    public function index(Request $request): Response
    {
        $sellers = $this->vendorService->getApprovedSellers(20);

        return Inertia::render('admin/sellers/index', [
            'sellers' => $sellers,
        ]);
    }

    /**
     * List pending seller applications.
     */
    public function pending(Request $request): Response
    {
        $pendingApplications = $this->vendorService->getPendingApplications(20);

        return Inertia::render('admin/sellers/pending', [
            'applications' => $pendingApplications,
        ]);
    }

    /**
     * List suspended sellers.
     */
    public function suspended(Request $request): Response
    {
        $suspendedSellers = $this->vendorService->getSuspendedSellers(20);

        return Inertia::render('admin/sellers/suspended', [
            'sellers' => $suspendedSellers,
        ]);
    }

    /**
     * List rejected sellers.
     */
    public function rejected(Request $request): Response
    {
        $rejectedSellers = $this->vendorService->getRejectedSellers(20);

        return Inertia::render('admin/sellers/rejected', [
            'sellers' => $rejectedSellers,
        ]);
    }

    /**
     * Approve a seller application.
     */
    public function approve(ApproveSellerRequest $request, SellerProfile $profile): \Illuminate\Http\JsonResponse
    {
        try {
            $this->vendorService->approveApplication($profile, $request->user());

            // Log the approval
            $this->auditLogService->logSellerApproval(
                $request->user()->id,
                $profile,
                $request
            );

            return response()->json([
                'success' => true,
                'message' => 'Seller application approved successfully.',
                'data' => [
                    'profile_id' => $profile->id,
                    'status' => $profile->fresh()->status,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Reject a seller application.
     */
    public function reject(RejectSellerRequest $request, SellerProfile $profile): \Illuminate\Http\JsonResponse
    {
        try {
            $this->vendorService->rejectApplication($profile, $request->validated('reason'));

            // Log the rejection
            $this->auditLogService->logSellerRejection(
                $request->user()->id,
                $profile,
                $request->validated('reason'),
                $request
            );

            return response()->json([
                'success' => true,
                'message' => 'Seller application rejected.',
                'data' => [
                    'profile_id' => $profile->id,
                    'status' => $profile->fresh()->status,
                    'reason' => $request->validated('reason'),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Suspend an approved seller.
     */
    public function suspend(Request $request, SellerProfile $profile): \Illuminate\Http\JsonResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:10', 'max:1000'],
        ]);

        try {
            $this->vendorService->suspendSeller($profile, $validated['reason']);

            // Log the suspension
            $this->auditLogService->logSellerSuspension(
                $request->user()->id,
                $profile,
                $validated['reason'],
                $request
            );

            return response()->json([
                'success' => true,
                'message' => 'Seller has been suspended.',
                'data' => [
                    'profile_id' => $profile->id,
                    'status' => $profile->fresh()->status,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
