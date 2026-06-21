<?php

namespace App\Modules\Order\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Http\Requests\CheckoutRequest;
use App\Modules\Order\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly OrderService $orderService
    ) {}

    /**
     * Process checkout and create an order.
     *
     * @param CheckoutRequest $request
     * @return JsonResponse
     */
    public function store(CheckoutRequest $request): JsonResponse
    {
        try {
            $validated = $request->validated();

            // Get authenticated user
            $user = $request->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'You must be logged in to checkout.',
                ], 401);
            }

            // Extract billing data
            $billingData = [
                'name' => $validated['billing']['name'],
                'email' => $validated['billing']['email'],
                'address' => $validated['billing']['address'],
                'city' => $validated['billing']['city'],
                'state' => $validated['billing']['state'],
                'postal_code' => $validated['billing']['postal_code'],
                'country' => $validated['billing']['country'],
            ];

            // Extract metadata
            $metadata = $validated['metadata'] ?? [];

            // Create the order
            $order = $this->orderService->createOrder(
                userId: $user->id,
                cartItems: $validated['items'],
                billingData: $billingData,
                metadata: $metadata
            );

            // Return success response with order details
            return response()->json([
                'success' => true,
                'message' => 'Order created successfully.',
                'data' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                    'status' => $order->status,
                    'total' => $order->total,
                    'currency' => $order->currency,
                    'created_at' => $order->created_at->toIso8601String(),
                ],
            ], 201);

        } catch (\Exception $e) {
            // Log the error
            Log::error('Checkout failed', [
                'user_id' => $request->user()?->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            // Return error response
            return response()->json([
                'success' => false,
                'message' => 'Failed to process checkout. Please try again.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Validate cart items before checkout.
     *
     * @param CheckoutRequest $request
     * @return JsonResponse
     */
    public function validate(CheckoutRequest $request): JsonResponse
    {
        // If validation passes, return success
        return response()->json([
            'success' => true,
            'message' => 'Cart validation successful.',
        ]);
    }
}
