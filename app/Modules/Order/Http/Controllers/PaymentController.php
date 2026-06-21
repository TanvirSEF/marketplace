<?php

namespace App\Modules\Order\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Order\Services\StripeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function __construct(
        private readonly StripeService $stripeService,
        private readonly OrderRepositoryInterface $orderRepository
    ) {}

    /**
     * Create Stripe Checkout Session for an order.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function createCheckoutSession(Request $request): JsonResponse
    {
        try {
            $orderId = $request->input('order_id');

            if (!$orderId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Order ID is required.',
                ], 400);
            }

            $order = $this->orderRepository->find($orderId);

            if (!$order) {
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

            $session = $this->stripeService->createCheckoutSession($order);

            return response()->json([
                'success' => true,
                'data' => [
                    'session_id' => $session['id'],
                    'url' => $session['url'],
                ],
            ]);

        } catch (\RuntimeException $e) {
            // Configuration errors
            Log::error('Stripe configuration error', [
                'error' => $e->getMessage(),
                'order_id' => $request->input('order_id'),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Payment system is not properly configured. Please contact support.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 503);

        } catch (\Stripe\Exception\AuthenticationException $e) {
            // Invalid API keys
            Log::error('Stripe authentication failed', [
                'error' => $e->getMessage(),
                'order_id' => $request->input('order_id'),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Payment system authentication failed. Please contact support.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 503);

        } catch (\Stripe\Exception\ApiErrorException $e) {
            // Stripe API errors
            Log::error('Stripe API error', [
                'error' => $e->getMessage(),
                'order_id' => $request->input('order_id'),
                'stripe_code' => $e->getStripeCode(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unable to create payment session. Please try again or contact support.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);

        } catch (\Exception $e) {
            // General errors
            Log::error('Failed to create Stripe checkout session', [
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
     * Handle successful payment redirect.
     *
     * @param Request $request
     * @return Response
     */
    public function success(Request $request): Response
    {
        $sessionId = $request->query('session_id');

        // Validate session_id is provided
        if (!$sessionId) {
            abort(400, 'Session ID is required');
        }

        try {
            $session = $this->stripeService->retrieveSession($sessionId);
            
            $orderId = $session->metadata->order_id ?? null;
            $order = $orderId ? $this->orderRepository->find($orderId) : null;

            return Inertia::render('payment/success', [
                'session' => [
                    'id' => $session->id,
                    'payment_status' => $session->payment_status,
                    'customer_email' => $session->customer_email,
                    'amount_total' => $session->amount_total,
                    'currency' => $session->currency,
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
            Log::error('Failed to retrieve payment session', [
                'session_id' => $sessionId,
                'error' => $e->getMessage(),
            ]);

            return Inertia::render('payment/success', [
                'error' => 'Failed to retrieve payment information.',
            ]);
        }
    }

    /**
     * Handle payment cancellation redirect.
     *
     * @return Response
     */
    public function cancel(): Response
    {
        return Inertia::render('payment/cancel');
    }
}
