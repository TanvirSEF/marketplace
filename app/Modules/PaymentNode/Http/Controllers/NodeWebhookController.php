<?php

namespace App\Modules\PaymentNode\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Services\StripeService;
use App\Modules\Order\Services\WompiService;
use App\Modules\PaymentNode\Models\NodePayment;
use App\Modules\PaymentNode\Services\DevNodeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class NodeWebhookController extends Controller
{
    public function __construct(
        private readonly StripeService $stripeService,
        private readonly WompiService $wompiService,
        private readonly DevNodeService $nodeService,
    ) {}

    /**
     * POST /webhook/node/stripe
     * Handle Stripe webhook events for node-originated payments.
     * The Stripe Checkout Session metadata will contain 'node_payment_id'.
     */
    public function handleStripe(Request $request): JsonResponse
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');

        try {
            $event = $this->stripeService->constructWebhookEvent($payload, $sigHeader);
        } catch (\UnexpectedValueException $e) {
            Log::error('Dev Node webhook: invalid payload', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Invalid payload'], 400);
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            Log::error('Dev Node webhook: invalid signature', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        try {
            switch ($event->type) {
                case 'checkout.session.completed':
                    $this->handleCheckoutCompleted($event->data->object);
                    break;

                case 'checkout.session.expired':
                    $this->handleCheckoutExpired($event->data->object);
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
                    Log::info('Dev Node webhook: unhandled event type', [
                        'type' => $event->type,
                    ]);
            }
        } catch (\Exception $e) {
            Log::error('Dev Node webhook: handling failed', [
                'event_type' => $event->type,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            // Return 200 to prevent Stripe retries for non-recoverable errors
            return response()->json(['status' => 'error_logged']);
        }

        return response()->json(['status' => 'success']);
    }

    /**
     * Handle checkout.session.completed — mark payment as completed and notify hub.
     */
    private function handleCheckoutCompleted($session): void
    {
        $nodePaymentId = $session->metadata->node_payment_id ?? null;

        if (!$nodePaymentId) {
            Log::warning('Dev Node webhook: checkout.completed without node_payment_id', [
                'session_id' => $session->id,
            ]);
            return;
        }

        $nodePayment = NodePayment::find($nodePaymentId);

        if (!$nodePayment) {
            Log::error('Dev Node webhook: NodePayment not found', [
                'node_payment_id' => $nodePaymentId,
                'session_id' => $session->id,
            ]);
            return;
        }

        if ($nodePayment->isCompleted()) {
            Log::info('Dev Node webhook: payment already completed, skipping', [
                'node_payment_id' => $nodePayment->id,
                'session_id' => $session->id,
            ]);
            return;
        }

        $nodePayment->markCompleted(
            $session->payment_intent,
            $session->id
        );

        Log::info('Dev Node webhook: checkout completed', [
            'node_payment_id' => $nodePayment->id,
            'hub_order_id' => $nodePayment->hub_order_id,
            'session_id' => $session->id,
        ]);

        $this->nodeService->sendStatusToHub($nodePayment);
    }

    /**
     * Handle checkout.session.expired — mark payment as failed and notify hub.
     */
    private function handleCheckoutExpired($session): void
    {
        $nodePaymentId = $session->metadata->node_payment_id ?? null;

        if (!$nodePaymentId) {
            return;
        }

        $nodePayment = NodePayment::find($nodePaymentId);
        if (!$nodePayment || $nodePayment->isCompleted()) {
            return;
        }

        $nodePayment->markFailed();

        Log::info('Dev Node webhook: checkout expired', [
            'node_payment_id' => $nodePayment->id,
            'hub_order_id' => $nodePayment->hub_order_id,
            'session_id' => $session->id,
        ]);

        $this->nodeService->sendStatusToHub($nodePayment);
    }

    /**
     * Handle payment_intent.succeeded — log and forward to hub.
     */
    private function handlePaymentIntentSucceeded($paymentIntent): void
    {
        $nodePaymentId = $paymentIntent->metadata->node_payment_id ?? null;

        if (!$nodePaymentId) {
            return;
        }

        $nodePayment = NodePayment::find($nodePaymentId);
        if (!$nodePayment) {
            return;
        }

        // Update payment_id if we received it via payment intent
        if (!$nodePayment->payment_id) {
            $nodePayment->update([
                'payment_id' => $paymentIntent->id,
            ]);
        }

        Log::info('Dev Node webhook: payment intent succeeded', [
            'node_payment_id' => $nodePayment->id,
            'hub_order_id' => $nodePayment->hub_order_id,
            'payment_intent_id' => $paymentIntent->id,
        ]);

        // Forward to hub if not already done by checkout.session.completed
        if (!$nodePayment->isCompleted()) {
            $nodePayment->markCompleted($paymentIntent->id, $paymentIntent->latest_charge ?? null);
            $this->nodeService->sendStatusToHub($nodePayment);
        }
    }

    /**
     * Handle payment_intent.payment_failed — mark as failed and notify hub.
     */
    private function handlePaymentIntentFailed($paymentIntent): void
    {
        $nodePaymentId = $paymentIntent->metadata->node_payment_id ?? null;

        if (!$nodePaymentId) {
            return;
        }

        $nodePayment = NodePayment::find($nodePaymentId);
        if (!$nodePayment || $nodePayment->isCompleted()) {
            return;
        }

        $nodePayment->markFailed();

        Log::warning('Dev Node webhook: payment intent failed', [
            'node_payment_id' => $nodePayment->id,
            'hub_order_id' => $nodePayment->hub_order_id,
            'payment_intent_id' => $paymentIntent->id,
            'error' => $paymentIntent->last_payment_error?->message ?? 'Unknown',
        ]);

        $this->nodeService->sendStatusToHub($nodePayment);
    }

    /**
     * Handle charge.refunded — mark as refunded and notify hub.
     */
    private function handleChargeRefunded($charge): void
    {
        $paymentIntentId = $charge->payment_intent;

        if (!$paymentIntentId) {
            return;
        }

        $nodePayment = NodePayment::where('payment_id', $paymentIntentId)->first();

        if (!$nodePayment) {
            return;
        }

        $nodePayment->markRefunded();

        Log::info('Dev Node webhook: charge refunded', [
            'node_payment_id' => $nodePayment->id,
            'hub_order_id' => $nodePayment->hub_order_id,
            'charge_id' => $charge->id,
        ]);

        $this->nodeService->sendStatusToHub($nodePayment);
    }

    /**
     * POST /webhook/node/wompi
     * Handle Wompi webhook events for node-originated payments.
     */
    public function handleWompi(Request $request): JsonResponse
    {
        $payload = $request->all();
        $signature = $request->header('X-Wompi-Signature', '');

        if (!$this->wompiService->verifyWebhookSignature($payload, $signature)) {
            Log::error('Dev Node Wompi webhook: invalid signature');

            return response()->json(['error' => 'Invalid signature'], 400);
        }

        $eventType = $payload['event'] ?? $payload['type'] ?? null;

        try {
            switch ($eventType) {
                case 'transaction.updated':
                case 'TRANSACTION_UPDATED':
                    $this->handleWompiTransactionUpdated($payload);
                    break;

                default:
                    Log::info('Dev Node Wompi webhook: unhandled event type', [
                        'type' => $eventType,
                    ]);
            }
        } catch (\Exception $e) {
            Log::error('Dev Node Wompi webhook: handling failed', [
                'event_type' => $eventType,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json(['status' => 'error_logged']);
        }

        return response()->json(['status' => 'success']);
    }

    private function handleWompiTransactionUpdated(array $payload): void
    {
        $transaction = $payload['data']['transaction'] ?? $payload['transaction'] ?? null;

        if (!$transaction) {
            Log::warning('Dev Node Wompi webhook: transaction data missing', ['payload' => $payload]);

            return;
        }

        $reference = $transaction['reference'] ?? null;
        $status = $transaction['status'] ?? null;
        $transactionId = $transaction['id'] ?? null;

        if (!$reference) {
            Log::warning('Dev Node Wompi webhook: transaction missing reference', ['transaction_id' => $transactionId]);

            return;
        }

        $nodePayment = NodePayment::where('session_id', $reference)
            ->where('gateway', 'wompi')
            ->first();

        if (!$nodePayment) {
            Log::error('Dev Node Wompi webhook: NodePayment not found for reference', [
                'reference' => $reference,
                'transaction_id' => $transactionId,
            ]);

            return;
        }

        switch ($status) {
            case 'APPROVED':
            case 'approved':
                if (!$nodePayment->isCompleted()) {
                    $nodePayment->markCompleted((string) $transactionId, (string) $transactionId);

                    Log::info('Dev Node Wompi webhook: payment approved', [
                        'node_payment_id' => $nodePayment->id,
                        'hub_order_id' => $nodePayment->hub_order_id,
                        'transaction_id' => $transactionId,
                    ]);

                    $this->nodeService->sendStatusToHub($nodePayment);
                }
                break;

            case 'DECLINED':
            case 'declined':
                if (!$nodePayment->isCompleted()) {
                    $nodePayment->markFailed();

                    Log::warning('Dev Node Wompi webhook: payment declined', [
                        'node_payment_id' => $nodePayment->id,
                        'hub_order_id' => $nodePayment->hub_order_id,
                        'transaction_id' => $transactionId,
                    ]);

                    $this->nodeService->sendStatusToHub($nodePayment);
                }
                break;

            case 'VOIDED':
            case 'voided':
            case 'REFUNDED':
            case 'refunded':
                $nodePayment->markRefunded();

                Log::info('Dev Node Wompi webhook: payment refunded/voided', [
                    'node_payment_id' => $nodePayment->id,
                    'hub_order_id' => $nodePayment->hub_order_id,
                    'transaction_id' => $transactionId,
                ]);

                $this->nodeService->sendStatusToHub($nodePayment);
                break;

            default:
                Log::info('Dev Node Wompi webhook: unhandled status', [
                    'node_payment_id' => $nodePayment->id,
                    'status' => $status,
                    'transaction_id' => $transactionId,
                ]);
        }
    }
}
