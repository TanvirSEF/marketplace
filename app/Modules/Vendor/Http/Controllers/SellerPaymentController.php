<?php

namespace App\Modules\Vendor\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Vendor\Http\Requests\PayoutSettingsRequest;
use App\Modules\Vendor\Http\Requests\WithdrawalRequest;
use App\Modules\Vendor\Services\SellerPaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SellerPaymentController extends Controller
{
    public function __construct(
        private readonly SellerPaymentService $paymentService
    ) {}

    /**
     * Display the payment overview page.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $sellerId = $user->id;

        $summary = $this->paymentService->getPaymentSummary($sellerId);

        return Inertia::render('seller/payments/index', [
            'summary' => $summary,
        ]);
    }

    /**
     * Display the transaction history page.
     */
    public function transactions(Request $request): Response
    {
        $user = $request->user();
        $sellerId = $user->id;

        $filters = [
            'type' => $request->get('type'),
            'status' => $request->get('status'),
            'period' => $request->get('period', '30'),
        ];

        $transactions = $this->paymentService->getTransactions(
            $sellerId,
            array_filter($filters),
            $request->get('per_page', 15)
        );

        $summary = $this->paymentService->getPaymentSummary($sellerId);

        return Inertia::render('seller/payments/transactions', [
            'transactions' => $transactions,
            'summary' => $summary,
            'filters' => $filters,
        ]);
    }

    /**
     * Display the payouts/withdrawals page.
     */
    public function payouts(Request $request): Response
    {
        $user = $request->user();
        $sellerId = $user->id;

        $filters = [
            'status' => $request->get('status'),
        ];

        $payouts = $this->paymentService->getPayouts(
            $sellerId,
            array_filter($filters),
            $request->get('per_page', 15)
        );

        $summary = $this->paymentService->getPaymentSummary($sellerId);

        // Add minimum withdrawal to summary
        $summary['minimum_withdrawal'] = config('marketplace.payout.minimum_withdrawal', 10.00) * 100;

        return Inertia::render('seller/payments/payouts', [
            'payouts' => $payouts,
            'summary' => $summary,
            'filters' => $filters,
        ]);
    }

    /**
     * Display the payout settings page.
     */
    public function settings(Request $request): Response
    {
        $user = $request->user();
        $sellerId = $user->id;

        $settings = $this->paymentService->getPayoutSettings($sellerId);
        $verificationStatus = $this->paymentService->getVerificationStatus($sellerId);
        $availableMethods = $this->paymentService->getAvailablePayoutMethods();

        return Inertia::render('seller/payments/settings', [
            'settings' => $settings,
            'verificationStatus' => $verificationStatus,
            'availableMethods' => $availableMethods,
        ]);
    }

    /**
     * Update payout settings.
     */
    public function updateSettings(PayoutSettingsRequest $request): RedirectResponse
    {
        $user = $request->user();
        $sellerId = $user->id;

        try {
            $this->paymentService->updatePayoutSettings($sellerId, $request->validated());

            return back()->with('success', 'Payout settings updated successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage())->withInput();
        }
    }

    /**
     * Request a withdrawal.
     */
    public function withdraw(WithdrawalRequest $request): RedirectResponse
    {
        $user = $request->user();
        $sellerId = $user->id;

        try {
            $amount = (float) $request->validated('amount');
            $notes = $request->validated('notes');

            $this->paymentService->requestWithdrawal($sellerId, $amount, $notes);

            return back()->with('success', 'Withdrawal request submitted successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage())->withInput();
        }
    }

    /**
     * API: Get transaction history (JSON response).
     */
    public function apiTransactions(Request $request)
    {
        $user = $request->user();
        $sellerId = $user->id;

        $filters = [
            'type' => $request->get('type'),
            'status' => $request->get('status'),
            'period' => $request->get('period'),
        ];

        $transactions = $this->paymentService->getTransactions(
            $sellerId,
            array_filter($filters),
            $request->get('per_page', 15)
        );

        return response()->json([
            'transactions' => $transactions,
        ]);
    }

    /**
     * API: Get payout summary (JSON response).
     */
    public function apiSummary(Request $request)
    {
        $user = $request->user();
        $sellerId = $user->id;

        $summary = $this->paymentService->getPaymentSummary($sellerId);

        return response()->json([
            'summary' => $summary,
        ]);
    }

    /**
     * API: Request withdrawal (JSON response).
     */
    public function apiWithdraw(WithdrawalRequest $request)
    {
        $user = $request->user();
        $sellerId = $user->id;

        try {
            $amount = (float) $request->validated('amount');
            $notes = $request->validated('notes');

            $payout = $this->paymentService->requestWithdrawal($sellerId, $amount, $notes);

            return response()->json([
                'success' => true,
                'message' => 'Withdrawal request submitted successfully.',
                'payout' => $payout,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * API: Update payout settings (JSON response).
     */
    public function apiUpdateSettings(PayoutSettingsRequest $request)
    {
        $user = $request->user();
        $sellerId = $user->id;

        try {
            $this->paymentService->updatePayoutSettings($sellerId, $request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Payout settings updated successfully.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Redirect to Stripe Connect OAuth flow.
     */
    public function stripeConnect(Request $request): RedirectResponse
    {
        $user = $request->user();

        try {
            $authUrl = $this->paymentService->getStripeConnectUrl($user->id);

            return redirect()->away($authUrl);
        } catch (\Exception $e) {
            return redirect()
                ->route('seller.payments.settings')
                ->with('error', 'Unable to connect Stripe account: ' . $e->getMessage());
        }
    }

    /**
     * Handle Stripe Connect OAuth callback.
     */
    public function stripeCallback(Request $request): RedirectResponse
    {
        $user = $request->user();
        $code = $request->get('code');
        $error = $request->get('error');

        if ($error) {
            return redirect()
                ->route('seller.payments.settings')
                ->with('error', 'Stripe connection was cancelled or failed: ' . $request->get('error_description', $error));
        }

        if (!$code) {
            return redirect()
                ->route('seller.payments.settings')
                ->with('error', 'Invalid Stripe callback. Please try again.');
        }

        try {
            $this->paymentService->connectStripeAccount($user->id, $code);

            return redirect()
                ->route('seller.payments.settings')
                ->with('success', 'Stripe account connected successfully!');
        } catch (\Exception $e) {
            return redirect()
                ->route('seller.payments.settings')
                ->with('error', 'Failed to connect Stripe account: ' . $e->getMessage());
        }
    }
}
