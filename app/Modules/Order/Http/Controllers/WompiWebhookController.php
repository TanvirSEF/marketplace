<?php

namespace App\Modules\Order\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Order\Services\OrderService;
use App\Modules\Order\Services\WompiService;
use App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WompiWebhookController extends Controller
{
    public function __construct(
        private readonly WompiService $wompiService,
        private readonly OrderService $orderService,
        private readonly OrderRepositoryInterface $orderRepository,
        private readonly SellerPaymentRepositoryInterface $sellerPaymentRepository
    ) {}

    /**
     * Handle Wompi webhook events.
     */
    public function handle(Request $request): JsonResponse
    {
        $payload = $request->all();
        $signature = $request->header('X-Wompi-Signature', '');

        // Verify webhook signature
        if (! $this->wompiService->verifyWebhookSignature($payload, $signature)) {
            Log::error('Invalid Wompi webhook signature');

            return response()->json(['error' => 'Invalid signature'], 400);
        }

        $eventType = $payload['event'] ?? $payload['type'] ?? null;

        try {
            switch ($eventType) {
                case 'transaction.updated':
                case 'TRANSACTION_UPDATED':
                    $this->handleTransactionUpdated($payload);
                    break;

                default:
                    Log::info('Unhandled Wompi webhook event', [
                        'type' => $eventType,
                        'payload' => $payload,
                    ]);
            }
        } catch (\Exception $e) {
            Log::error('Wompi webhook handling failed', [
                'event_type' => $eventType,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            // Return 200 even on error to prevent retries
            return response()->json(['status' => 'error_logged']);
        }

        return response()->json(['status' => 'success']);
    }

    /**
     * Handle transaction updated event.
     *
     * Wompi sends this when a transaction status changes (e.g., APPROVED, DECLINED, VOIDED).
     */
    private function handleTransactionUpdated(array $payload): void
    {
        $transaction = $payload['data']['transaction'] ?? $payload['transaction'] ?? null;

        if (! $transaction) {
            Log::warning('Wompi webhook: transaction data missing from payload', ['payload' => $payload]);

            return;
        }

        $reference = $transaction['reference'] ?? null;
        $status = $transaction['status'] ?? null;
        $transactionId = $transaction['id'] ?? null;

        if (! $reference) {
            Log::warning('Wompi webhook: transaction missing reference', ['transaction_id' => $transactionId]);

            return;
        }

        // Find the order by order number (reference)
        $order = $this->orderRepository->findByOrderNumber($reference);

        if (! $order) {
            Log::error('Wompi webhook: order not found for reference', [
                'reference' => $reference,
                'transaction_id' => $transactionId,
            ]);

            return;
        }

        switch ($status) {
            case 'APPROVED':
            case 'approved':
                if ($order->status === 'pending') {
                    $paymentData = [
                        'payment_method' => 'wompi',
                        'payment_intent_id' => (string) $transactionId,
                        'transaction_id' => (string) $transactionId,
                        'paid_at' => now(),
                    ];

                    $success = $this->orderService->processPayment($order, $paymentData);

                    if ($success) {
                        Log::info('Wompi payment processed successfully', [
                            'order_id' => $order->id,
                            'order_number' => $order->order_number,
                            'transaction_id' => $transactionId,
                        ]);
                    } else {
                        Log::error('Failed to process Wompi payment', [
                            'order_id' => $order->id,
                            'transaction_id' => $transactionId,
                        ]);
                    }
                }
                break;

            case 'DECLINED':
            case 'declined':
                if ($order->status === 'pending') {
                    $this->orderRepository->updateStatus($order, 'failed');

                    Log::warning('Wompi transaction declined', [
                        'order_id' => $order->id,
                        'order_number' => $order->order_number,
                        'transaction_id' => $transactionId,
                    ]);
                }
                break;

            case 'VOIDED':
            case 'voided':
            case 'REFUNDED':
            case 'refunded':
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
                                'refund_reason' => 'wompi_'.strtolower($status),
                            ],
                        ]);
                    }
                }

                Log::info('Wompi transaction refunded/voided, seller transactions updated', [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                    'transaction_id' => $transactionId,
                    'status' => $status,
                ]);
                break;

            default:
                Log::info('Wompi transaction status update', [
                    'order_id' => $order->id,
                    'status' => $status,
                    'transaction_id' => $transactionId,
                ]);
        }
    }
}
