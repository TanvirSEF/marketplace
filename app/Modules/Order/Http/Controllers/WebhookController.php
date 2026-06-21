<?php

namespace App\Modules\Order\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Order\Services\OrderService;
use App\Modules\Order\Services\StripeService;
use App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function __construct(
        private readonly StripeService $stripeService,
        private readonly OrderService $orderService,
        private readonly OrderRepositoryInterface $orderRepository,
        private readonly SellerPaymentRepositoryInterface $sellerPaymentRepository
    ) {}

    /**
     * Handle Stripe webhook events.
     */
    public function handle(Request $request): JsonResponse
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');

        try {
            $event = $this->stripeService->constructWebhookEvent($payload, $sigHeader);
        } catch (\UnexpectedValueException $e) {
            Log::error('Invalid webhook payload', ['error' => $e->getMessage()]);

            return response()->json(['error' => 'Invalid payload'], 400);
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            Log::error('Invalid webhook signature', ['error' => $e->getMessage()]);

            return response()->json(['error' => 'Invalid signature'], 400);
        }

        // Handle the event
        try {
            switch ($event->type) {
                case 'checkout.session.completed':
                    $this->handleCheckoutSessionCompleted($event->data->object);
                    break;

                case 'checkout.session.expired':
                    $this->handleCheckoutSessionExpired($event->data->object);
                    break;

                case 'payment_intent.succeeded':
                    $this->handlePaymentIntentSucceeded($event->data->object);
                    break;

                case 'payment_intent.payment_failed':
                    $this->handlePaymentIntentFailed($event->data->object);
                    break;

                case 'charge.refunded':
                    $this->handleChargeRefunded($event->data->object);
                    break;

                default:
                    Log::info('Unhandled webhook event', ['type' => $event->type]);
            }
        } catch (\Exception $e) {
            Log::error('Webhook handling failed', [
                'event_type' => $event->type,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            // Return 200 even on error to prevent Stripe from retrying
            // Log the error for manual investigation
            return response()->json(['status' => 'error_logged']);
        }

        return response()->json(['status' => 'success']);
    }

    /**
     * Handle successful checkout session completion.
     *
     * @param  \Stripe\Checkout\Session  $session
     */
    private function handleCheckoutSessionCompleted($session): void
    {
        $orderId = $session->metadata->order_id ?? null;

        if (! $orderId) {
            Log::warning('Checkout session completed without order ID', ['session_id' => $session->id]);

            return;
        }

        $order = $this->orderRepository->find($orderId);

        if (! $order) {
            Log::error('Order not found for checkout session', [
                'session_id' => $session->id,
                'order_id' => $orderId,
            ]);

            return;
        }

        // Mark order as paid and process payment
        $paymentData = [
            'payment_method' => 'stripe',
            'payment_intent_id' => $session->payment_intent,
            'transaction_id' => $session->id,
            'paid_at' => now(),
        ];

        $success = $this->orderService->processPayment($order, $paymentData);

        if ($success) {
            Log::info('Order payment processed successfully', [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'session_id' => $session->id,
            ]);
        } else {
            Log::error('Failed to process order payment', [
                'order_id' => $order->id,
                'session_id' => $session->id,
            ]);
        }
    }

    /**
     * Handle expired checkout session.
     *
     * @param  \Stripe\Checkout\Session  $session
     */
    private function handleCheckoutSessionExpired($session): void
    {
        $orderId = $session->metadata->order_id ?? null;

        if ($orderId) {
            Log::info('Checkout session expired', [
                'session_id' => $session->id,
                'order_id' => $orderId,
            ]);

            // Optionally update order status to 'failed' or send notification
        }
    }

    /**
     * Handle successful payment intent.
     *
     * @param  \Stripe\PaymentIntent  $paymentIntent
     */
    private function handlePaymentIntentSucceeded($paymentIntent): void
    {
        $orderId = $paymentIntent->metadata->order_id ?? null;

        if ($orderId) {
            Log::info('Payment intent succeeded', [
                'payment_intent_id' => $paymentIntent->id,
                'order_id' => $orderId,
                'amount' => $paymentIntent->amount,
            ]);
        }
    }

    /**
     * Handle failed payment intent.
     *
     * @param  \Stripe\PaymentIntent  $paymentIntent
     */
    private function handlePaymentIntentFailed($paymentIntent): void
    {
        $orderId = $paymentIntent->metadata->order_id ?? null;

        if ($orderId) {
            $order = $this->orderRepository->find($orderId);

            if ($order) {
                $this->orderRepository->updateStatus($order, 'failed');

                Log::warning('Payment intent failed', [
                    'payment_intent_id' => $paymentIntent->id,
                    'order_id' => $orderId,
                    'order_number' => $order->order_number,
                    'error' => $paymentIntent->last_payment_error?->message ?? 'Unknown error',
                ]);
            }
        }
    }

    /**
     * Handle charge refunded.
     *
     * @param  \Stripe\Charge  $charge
     */
    private function handleChargeRefunded($charge): void
    {
        $paymentIntentId = $charge->payment_intent;

        if ($paymentIntentId) {
            $order = $this->orderRepository->findByPaymentIntent($paymentIntentId);

            if ($order) {
                $this->orderRepository->updateStatus($order, 'refunded');

                foreach ($order->items as $item) {
                    if ($item->seller_id && $item->seller_earnings > 0) {
                        $this->sellerPaymentRepository->createTransaction([
                            'seller_id' => $item->seller_id,
                            'type' => 'refund',
                            'amount' => $item->seller_earnings,
                            'currency' => $item->currency,
                            'status' => 'completed',
                            'description' => "Refund: {$item->product_title} ({$order->order_number})",
                            'reference_type' => get_class($item),
                            'reference_id' => $item->id,
                            'order_item_id' => $item->id,
                            'processed_at' => now(),
                            'metadata' => [
                                'order_id' => $order->id,
                                'order_number' => $order->order_number,
                                'refund_reason' => 'charge_refunded',
                            ],
                        ]);
                    }
                }

                Log::info('Charge refunded, order and seller transactions updated', [
                    'charge_id' => $charge->id,
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                    'amount_refunded' => $charge->amount_refunded,
                ]);
            }
        }
    }
}
