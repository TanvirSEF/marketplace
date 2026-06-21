<?php

namespace App\Modules\Order\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Order\Services\WompiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class WompiPaymentController extends Controller
{
    public function __construct(
        private readonly WompiService $wompiService,
        private readonly OrderRepositoryInterface $orderRepository
    ) {}

    /**
     * Create Wompi checkout session for an order.
     */
    public function createCheckoutSession(Request $request): JsonResponse
    {
        if (! $this->wompiService->isEnabled()) {
            return response()->json([
                'success' => false,
                'message' => 'Wompi payment gateway is not enabled.',
            ], 503);
        }

        try {
            $orderId = $request->input('order_id');

            if (! $orderId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Order ID is required.',
                ], 400);
            }

            $order = $this->orderRepository->find($orderId);

            if (! $order) {
                return response()->json([
                    'success' => false,
                    'message' => 'Order not found.',
                ], 404);
            }

            // Verify order belongs to authenticated user
            if ($order->user_id !== $request->user()->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized access to order.',
                ], 403);
            }

            // Verify order is pending
            if ($order->status !== 'pending') {
                return response()->json([
                    'success' => false,
                    'message' => 'Order is not pending payment.',
                ], 400);
            }

            $session = $this->wompiService->createCheckoutSession($order);

            return response()->json([
                'success' => true,
                'data' => [
                    'session_id' => $session['id'],
                    'url' => $session['url'],
                    'reference' => $session['reference'],
                    'public_key' => $this->wompiService->getPublicKey(),
                    'form_params' => $session['form_params'] ?? null,
                ],
            ]);

        } catch (\RuntimeException $e) {
            Log::error('Wompi configuration error', [
                'error' => $e->getMessage(),
                'order_id' => $request->input('order_id'),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Payment system is not properly configured. Please contact support.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 503);

        } catch (\Exception $e) {
            Log::error('Failed to create Wompi checkout session', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'order_id' => $request->input('order_id'),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to create checkout session. Please try again.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Handle successful Wompi payment redirect.
     */
    public function success(Request $request): Response
    {
        $reference = $request->query('reference');

        if (! $reference) {
            abort(400, 'Order reference is required');
        }

        try {
            $order = $this->orderRepository->findByOrderNumber($reference);

            return Inertia::render('payment/success', [
                'session' => [
                    'id' => $reference,
                    'payment_status' => $order ? $order->status : 'unknown',
                    'customer_email' => $order?->billing_email,
                    'amount_total' => $order ? $this->wompiService->convertToWompiAmount($order->total) : 0,
                    'currency' => $order?->currency ?? 'USD',
                ],
                'order' => $order ? [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'total' => $order->total,
                    'currency' => $order->currency,
                    'status' => $order->status,
                ] : null,
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to process Wompi success redirect', [
                'reference' => $reference,
                'error' => $e->getMessage(),
            ]);

            return Inertia::render('payment/success', [
                'error' => 'Failed to retrieve payment information.',
            ]);
        }
    }

    /**
     * Handle Wompi payment cancellation redirect.
     */
    public function cancel(): Response
    {
        return Inertia::render('payment/cancel');
    }
}
