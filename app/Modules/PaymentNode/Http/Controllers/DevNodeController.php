<?php

namespace App\Modules\PaymentNode\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\PaymentNode\Services\DevNodeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class DevNodeController extends Controller
{
    public function __construct(
        private readonly DevNodeService $nodeService,
    ) {}

    /**
     * GET /wp-json/devnode/v1/ping
     * Health check endpoint — no authentication required.
     */
    public function ping(): JsonResponse
    {
        return response()->json([
            'status' => 'ok',
            'timestamp' => now()->toIso8601String(),
        ]);
    }

    /**
     * GET /wp-json/devnode/v1/config
     * Return supported payment methods and configuration.
     */
    public function config(): JsonResponse
    {
        return response()->json([
            'gateways' => config('devnode.supported_gateways', ['stripe']),
            'currency' => config('devnode.currency', config('services.wompi.currency', 'USD')),
        ]);
    }

    /**
     * POST /wp-json/devnode/v1/stripe/pay
     * Create a Stripe Checkout Session for a hub-forwarded payment.
     */
    public function stripePay(Request $request): JsonResponse
    {
        $validated = $this->validatePayRequest($request);

        try {
            $result = $this->nodeService->handleStripePay($validated);

            return response()->json($result);
        } catch (\RuntimeException $e) {
            Log::error('Dev Node: Stripe pay failed', [
                'hub_order_id' => $validated['order_id'] ?? null,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'error' => $e->getMessage(),
            ], 503);
        } catch (\Stripe\Exception\ApiErrorException $e) {
            Log::error('Dev Node: Stripe API error', [
                'hub_order_id' => $validated['order_id'] ?? null,
                'stripe_code' => $e->getStripeCode(),
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'error' => 'Payment gateway error',
            ], 500);
        } catch (\Exception $e) {
            Log::error('Dev Node: Unexpected error in stripe pay', [
                'hub_order_id' => $validated['order_id'] ?? null,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'success' => false,
                'error' => 'Internal error',
            ], 500);
        }
    }

    /**
     * POST /wp-json/devnode/v1/paypal/pay
     * PayPal gateway — not yet implemented.
     */
    public function paypalPay(Request $request): JsonResponse
    {
        $validated = $this->validatePayRequest($request);

        try {
            $result = $this->nodeService->handlePaypalPay($validated);
            return response()->json($result);
        } catch (\RuntimeException $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage(),
            ], 501);
        }
    }

    /**
     * POST /wp-json/devnode/v1/custom/pay
     * Custom gateway — not yet implemented.
     */
    public function customPay(Request $request): JsonResponse
    {
        $validated = $this->validatePayRequest($request);

        try {
            $result = $this->nodeService->handleCustomPay($validated);
            return response()->json($result);
        } catch (\RuntimeException $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage(),
            ], 501);
        }
    }

    /**
     * POST /wp-json/devnode/v1/wompi/pay
     * Create a Wompi checkout session for a hub-forwarded payment.
     */
    public function wompiPay(Request $request): JsonResponse
    {
        $validated = $this->validatePayRequest($request);

        try {
            $result = $this->nodeService->handleWompiPay($validated);

            return response()->json($result);
        } catch (\RuntimeException $e) {
            Log::error('Dev Node: Wompi pay failed', [
                'hub_order_id' => $validated['order_id'] ?? null,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'error' => $e->getMessage(),
            ], 503);
        } catch (\Exception $e) {
            Log::error('Dev Node: Unexpected error in wompi pay', [
                'hub_order_id' => $validated['order_id'] ?? null,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'success' => false,
                'error' => 'Internal error',
            ], 500);
        }
    }

    /**
     * Validate the common pay request fields.
     */
    private function validatePayRequest(Request $request): array
    {
        return Validator::make($request->all(), [
            'order_id' => 'required|string',
            'amount' => 'required|numeric|min:0.01',
            'currency' => 'required|string|size:3',
            'product_title' => 'required|string',
            'product_id' => 'nullable|integer',
            'customer_email' => 'nullable|email',
            'customer_name' => 'nullable|string|max:255',
            'return_url' => 'nullable|url',
            'cancel_url' => 'nullable|url',
            'webhook_url' => 'required|url',
        ])->validate();
    }
}
