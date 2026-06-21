<?php

namespace App\Modules\PaymentNode\Services;

use App\Modules\PaymentNode\Models\NodePayment;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Modules\Order\Services\WompiService;
use Stripe\StripeClient;
use Stripe\Exception\ApiErrorException;

class DevNodeService
{
    public function __construct(
        private readonly HmacService $hmacService,
        private readonly WompiService $wompiService,
        private ?StripeClient $stripe = null,
    ) {
        if (!$this->stripe) {
            $secret = config('services.stripe.secret');
            if ($secret) {
                $this->stripe = new StripeClient($secret);
            }
        }
    }

    /**
     * Handle a Stripe pay request from the Dev Pay hub.
     * Creates a NodePayment record and a Stripe Checkout Session.
     *
     * @return array{payment_url: string, session_id: string}
     * @throws \RuntimeException
     */
    public function handleStripePay(array $payload): array
    {
        $nodePayment = NodePayment::create([
            'hub_order_id' => (int) $payload['order_id'],
            'gateway' => 'stripe',
            'amount' => (float) $payload['amount'],
            'currency' => strtoupper($payload['currency']),
            'product_title' => $payload['product_title'] ?? null,
            'product_id' => $payload['product_id'] ?? null,
            'customer_email' => $payload['customer_email'] ?? null,
            'customer_name' => $payload['customer_name'] ?? null,
            'return_url' => $payload['return_url'] ?? null,
            'cancel_url' => $payload['cancel_url'] ?? null,
            'webhook_url' => $payload['webhook_url'],
            'status' => 'processing',
            'hub_payload' => $payload,
        ]);

        $session = $this->createStripeSession($nodePayment);

        $nodePayment->update([
            'session_id' => $session->id,
        ]);

        Log::info('Dev Node: Stripe checkout session created', [
            'node_payment_id' => $nodePayment->id,
            'hub_order_id' => $nodePayment->hub_order_id,
            'session_id' => $session->id,
        ]);

        return [
            'payment_url' => $session->url,
            'session_id' => $session->id,
        ];
    }

    /**
     * Handle a PayPal pay request (stub for future implementation).
     */
    public function handlePaypalPay(array $payload): array
    {
        NodePayment::create([
            'hub_order_id' => (int) $payload['order_id'],
            'gateway' => 'paypal',
            'amount' => (float) $payload['amount'],
            'currency' => strtoupper($payload['currency']),
            'product_title' => $payload['product_title'] ?? null,
            'product_id' => $payload['product_id'] ?? null,
            'customer_email' => $payload['customer_email'] ?? null,
            'customer_name' => $payload['customer_name'] ?? null,
            'return_url' => $payload['return_url'] ?? null,
            'cancel_url' => $payload['cancel_url'] ?? null,
            'webhook_url' => $payload['webhook_url'],
            'status' => 'pending',
            'hub_payload' => $payload,
        ]);

        throw new \RuntimeException('PayPal gateway is not yet implemented');
    }

    /**
     * Handle a custom pay request (stub for future implementation).
     */
    public function handleCustomPay(array $payload): array
    {
        NodePayment::create([
            'hub_order_id' => (int) $payload['order_id'],
            'gateway' => 'custom',
            'amount' => (float) $payload['amount'],
            'currency' => strtoupper($payload['currency']),
            'product_title' => $payload['product_title'] ?? null,
            'product_id' => $payload['product_id'] ?? null,
            'customer_email' => $payload['customer_email'] ?? null,
            'customer_name' => $payload['customer_name'] ?? null,
            'return_url' => $payload['return_url'] ?? null,
            'cancel_url' => $payload['cancel_url'] ?? null,
            'webhook_url' => $payload['webhook_url'],
            'status' => 'pending',
            'hub_payload' => $payload,
        ]);

        throw new \RuntimeException('Custom gateway is not yet implemented');
    }

    /**
     * Handle a Wompi pay request from the Dev Pay hub.
     * Creates a NodePayment record and generates a Wompi checkout URL.
     *
     * @return array{payment_url: string, reference: string}
     * @throws \RuntimeException
     */
    public function handleWompiPay(array $payload): array
    {
        if (!$this->wompiService->isEnabled()) {
            throw new \RuntimeException('Wompi payment gateway is not enabled on this node');
        }

        $amountInCents = isset($payload['amount_in_cents'])
            ? (int) $payload['amount_in_cents']
            : $this->wompiService->convertToWompiAmount((float) $payload['amount']);

        $currency = strtoupper($payload['currency'] ?? config('services.wompi.currency', 'COP'));

        $reference = 'DN-' . $payload['order_id'] . '-' . time();

        $webhookUrl = $payload['webhook_url'] ?? config('devnode.hub_sync_url');
        $wompiWebhookUrl = $payload['wompi_webhook_url'] ?? null;

        $nodePayment = NodePayment::create([
            'hub_order_id' => (int) $payload['order_id'],
            'gateway' => 'wompi',
            'amount' => (float) $payload['amount'],
            'currency' => $currency,
            'product_title' => $payload['product_title'] ?? null,
            'product_id' => $payload['product_id'] ?? null,
            'customer_email' => $payload['customer_email'] ?? null,
            'customer_name' => $payload['customer_name'] ?? null,
            'return_url' => $payload['return_url'] ?? null,
            'cancel_url' => $payload['cancel_url'] ?? null,
            'webhook_url' => $webhookUrl,
            'status' => 'processing',
            'hub_payload' => $payload,
            'metadata' => [
                'wompi_reference' => $reference,
                'amount_in_cents' => $amountInCents,
                'wompi_webhook_url' => $wompiWebhookUrl,
            ],
        ]);

        $integritySignature = $this->wompiService->generateIntegritySignature(
            $reference,
            $amountInCents,
            $currency
        );

        $publicKey = $this->wompiService->getPublicKey();

        $formParams = [
            'public-key' => $publicKey,
            'currency' => $currency,
            'amount-in-cents' => (string) $amountInCents,
            'reference' => $reference,
            'signature:integrity' => $integritySignature,
        ];

        $returnUrl = $nodePayment->return_url ?? config('app.url') . '/payment/wompi/success?reference=' . urlencode($reference);

        $appUrl = config('app.url', '');
        if (str_starts_with($appUrl, 'https://')) {
            $formParams['redirect-url'] = $returnUrl;
        }

        $queryParams = [
            'public-key=' . urlencode($publicKey),
            'currency=' . $currency,
            'amount-in-cents=' . $amountInCents,
            'reference=' . urlencode($reference),
            'signature:integrity=' . $integritySignature,
        ];
        if (isset($formParams['redirect-url'])) {
            $queryParams[] = 'redirect-url=' . urlencode($returnUrl);
        }

        $checkoutUrl = 'https://checkout.wompi.co/p/?' . implode('&', $queryParams);

        $nodePayment->update([
            'session_id' => $reference,
            'metadata' => array_merge($nodePayment->metadata ?? [], [
                'checkout_url' => $checkoutUrl,
                'form_params' => $formParams,
            ]),
        ]);

        Log::info('Dev Node: Wompi checkout session created', [
            'node_payment_id' => $nodePayment->id,
            'hub_order_id' => $nodePayment->hub_order_id,
            'reference' => $reference,
        ]);

        return [
            'payment_url' => $checkoutUrl,
            'session_id' => $reference,
            'reference' => $reference,
            'form_params' => $formParams,
        ];
    }

    /**
     * Forward payment status update to the Dev Pay hub.
     */
    public function sendStatusToHub(NodePayment $nodePayment): bool
    {
        $apiKey = config('devnode.api_key');

        if (!$apiKey) {
            Log::error('Dev Node: Cannot send status to hub - DEVNODE_API_KEY not configured');
            return false;
        }

        $payload = [
            'order_id' => (int) $nodePayment->hub_order_id,
            'status' => $nodePayment->status,
            'payment_id' => $nodePayment->payment_id,
            'transaction_id' => $nodePayment->transaction_id,
        ];

        $signed = $this->hmacService->generateSignedPayload($payload, $apiKey);

        try {
            /** @var Response $response */
            $response = Http::timeout(15)
                ->withHeaders([
                    'X-Dev-Signature' => $signed['signature'],
                    'Content-Type' => 'application/json',
                ])
                ->post($nodePayment->webhook_url, $signed['data']);

            if ($response->successful()) {
                Log::info('Dev Node: Status forwarded to hub', [
                    'node_payment_id' => $nodePayment->id,
                    'hub_order_id' => $nodePayment->hub_order_id,
                    'status' => $nodePayment->status,
                ]);

                return true;
            }

            Log::error('Dev Node: Hub rejected status update', [
                'node_payment_id' => $nodePayment->id,
                'hub_order_id' => $nodePayment->hub_order_id,
                'status_code' => $response->status(),
                'response' => $response->body(),
            ]);

            return false;
        } catch (\Exception $e) {
            Log::error('Dev Node: Failed to reach hub for status update', [
                'node_payment_id' => $nodePayment->id,
                'hub_order_id' => $nodePayment->hub_order_id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    /**
     * Create a Stripe Checkout Session for a node payment.
     * Uses the Stripe SDK directly with a single line item.
     */
    private function createStripeSession(NodePayment $payment): \Stripe\Checkout\Session
    {
        $currency = strtolower($payment->currency);
        $amountInCents = $this->convertToStripeAmount(
            (float) $payment->amount,
            $payment->currency
        );

        return $this->stripe->checkout->sessions->create([
            'payment_method_types' => ['card'],
            'line_items' => [
                [
                    'price_data' => [
                        'currency' => $currency,
                        'product_data' => [
                            'name' => $payment->product_title ?? 'Digital Product',
                        ],
                        'unit_amount' => $amountInCents,
                    ],
                    'quantity' => 1,
                ],
            ],
            'mode' => 'payment',
            'success_url' => $payment->return_url ?? config('app.url') . '/payment/success?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url' => $payment->cancel_url ?? config('app.url') . '/payment/cancel',
            'customer_email' => $payment->customer_email,
            'metadata' => [
                'node_payment_id' => $payment->id,
                'hub_order_id' => $payment->hub_order_id,
                'gateway' => 'stripe',
            ],
            'payment_intent_data' => [
                'metadata' => [
                    'node_payment_id' => $payment->id,
                    'hub_order_id' => $payment->hub_order_id,
                ],
            ],
        ]);
    }

    /**
     * Convert amount to Stripe format (cents).
     */
    private function convertToStripeAmount(float $amount, string $currency): int
    {
        $zeroDecimalCurrencies = [
            'BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA',
            'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF',
        ];

        if (in_array(strtoupper($currency), $zeroDecimalCurrencies)) {
            return (int) round($amount);
        }

        return (int) round($amount * 100);
    }
}
