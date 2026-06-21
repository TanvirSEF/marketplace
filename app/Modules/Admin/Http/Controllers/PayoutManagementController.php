<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\Vendor\Models\PayoutRecord;
use App\Modules\Vendor\Services\VendorPayoutService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PayoutManagementController extends Controller
{
    public function __construct(
        private readonly VendorPayoutService $payoutService,
        private readonly AuditLogService $auditLogService
    ) {}

    /**
     * Display payouts dashboard.
     */
    public function index(Request $request)
    {
        $status = $request->get('status', 'pending');
        $perPage = $request->get('per_page', 15);

        $payouts = match ($status) {
            'pending' => $this->payoutService->getPendingPayouts($perPage),
            'processing' => $this->payoutService->getProcessingPayouts($perPage),
            'completed' => $this->payoutService->getCompletedPayouts($perPage),
            'failed' => $this->payoutService->getFailedPayouts($perPage),
            default => $this->payoutService->getPendingPayouts($perPage),
        };

        $statistics = $this->payoutService->getStatistics();

        return Inertia::render('admin/payouts/index', [
            'payouts' => $payouts,
            'statistics' => $statistics,
            'filters' => [
                'status' => $status,
            ],
        ]);
    }

    /**
     * Display pending payouts.
     */
    public function pending(Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $payouts = $this->payoutService->getPendingPayouts($perPage);
        $statistics = $this->payoutService->getStatistics();

        return Inertia::render('admin/payouts/pending', [
            'payouts' => $payouts,
            'statistics' => $statistics,
        ]);
    }

    /**
     * Process a payout (mark as processing).
     */
    public function process(PayoutRecord $payout, Request $request)
    {
        try {
            $this->payoutService->processPayout($payout, $request->user());

            // Log the status change
            $this->auditLogService->logPayoutStatusChange(
                $request->user()->id,
                $payout,
                'processing',
                null,
                null,
                $request
            );

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Payout marked as processing.',
                ]);
            }

            return back()->with('success', 'Payout marked as processing.');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage(),
                ], 422);
            }

            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Complete a payout.
     */
    public function complete(PayoutRecord $payout, Request $request)
    {
        $validated = $request->validate([
            'transaction_reference' => 'required|string|max:255',
        ]);

        try {
            $this->payoutService->completePayout($payout, $validated['transaction_reference']);

            // Log the status change
            $this->auditLogService->logPayoutStatusChange(
                $request->user()->id,
                $payout,
                'completed',
                $validated['transaction_reference'],
                null,
                $request
            );

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Payout completed successfully.',
                ]);
            }

            return back()->with('success', 'Payout completed successfully.');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage(),
                ], 422);
            }

            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Fail a payout.
     */
    public function fail(PayoutRecord $payout, Request $request)
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        try {
            $this->payoutService->failPayout($payout, $validated['reason']);

            // Log the status change
            $this->auditLogService->logPayoutStatusChange(
                $request->user()->id,
                $payout,
                'failed',
                null,
                $validated['reason'],
                $request
            );

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Payout marked as failed.',
                ]);
            }

            return back()->with('success', 'Payout marked as failed.');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage(),
                ], 422);
            }

            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Create a new payout for a seller.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'seller_id' => 'required|integer|exists:users,id',
            'amount' => 'required|numeric|min:0.01',
            'notes' => 'nullable|string|max:500',
        ]);

        try {
            $payout = $this->payoutService->createPayout(
                $validated['seller_id'],
                $validated['amount'],
                $validated['notes'] ?? null,
                true // Skip earnings check for admin-created payouts
            );

            // Log the payout creation
            $this->auditLogService->logPayoutCreation(
                $request->user()->id,
                $payout,
                $request
            );

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Payout created successfully.',
                ]);
            }

            return back()->with('success', 'Payout created successfully.');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage(),
                ], 422);
            }

            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Get payout statistics.
     */
    public function statistics()
    {
        return response()->json([
            'statistics' => $this->payoutService->getStatistics(),
        ]);
    }
}
