<?php

namespace App\Modules\Order\Services;

use App\Modules\Order\Models\Order;
use Stripe\StripeClient;
use Stripe\Exception\ApiErrorException;
use Stripe\Exception\AuthenticationException;

class StripeService
{
    private StripeClient $stripe;

    public function __construct()
    {
        $this->validateConfiguration();
        $this->stripe = new StripeClient(config('services.stripe.secret'));
    }

    /**
     * Validate Stripe configuration.
     *
     * @throws \RuntimeException
     */
    private function validateConfiguration(): void
    {
        $secret = config('services.stripe.secret');
        $key = config('services.stripe.key');
        $webhookSecret = config('services.stripe.webhook_secret');

        if (empty($secret)) {
            throw new \RuntimeException(
                'Stripe secret key is not configured. Please set STRIPE_SECRET in your .env file.'
            );
        }

        if (empty($key)) {
            throw new \RuntimeException(
                'Stripe publishable key is not configured. Please set STRIPE_KEY in your .env file.'
            );
        }

        // Check for placeholder values
        if (str_contains($secret, 'your_secret_key') || str_contains($secret, 'placeholder')) {
            throw new \RuntimeException(
                'Stripe secret key is using a placeholder value. Please set a valid STRIPE_SECRET from your Stripe Dashboard.'
            );
        }

        if (str_contains($key, 'your_publishable_key') || str_contains($key, 'placeholder')) {
            throw new \RuntimeException(
                'Stripe publishable key is using a placeholder value. Please set a valid STRIPE_KEY from your Stripe Dashboard.'
            );
        }

        // Validate key format
        if (!str_starts_with($secret, 'sk_test_') && !str_starts_with($secret, 'sk_live_')) {
            throw new \RuntimeException(
                'Stripe secret key has an invalid format. It should start with "sk_test_" or "sk_live_".'
            );
        }

        if (!str_starts_with($key, 'pk_test_') && !str_starts_with($key, 'pk_live_')) {
            throw new \RuntimeException(
                'Stripe publishable key has an invalid format. It should start with "pk_test_" or "pk_live_".'
            );
        }
    }

    /**
     * Create a Stripe Checkout Session for an order.
     *
     * @param Order $order
     * @return array
     * @throws ApiErrorException
     * @throws \RuntimeException
     */
    public function createCheckoutSession(Order $order): array
    {
        // Validate order has items
        if ($order->items->isEmpty()) {
            throw new \RuntimeException('Cannot create checkout session for an order with no items.');
        }

        // Validate order has required billing information
        if (empty($order->billing_email)) {
            throw new \RuntimeException('Order is missing required billing email address.');
        }

        $lineItems = [];

        foreach ($order->items as $item) {
            // Validate item data
            if (empty($item->product_title)) {
                throw new \RuntimeException('Order item is missing product title.');
            }

            if ($item->price <= 0) {
                throw new \RuntimeException('Order item has invalid price.');
            }

            $lineItems[] = [
                'price_data' => [
                    'currency' => strtolower($item->currency),
                    'product_data' => [
                        'name' => $item->product_title,
                        'description' => $item->product_description,
                        'images' => $item->product_image_url ? [$item->product_image_url] : [],
                        'metadata' => [
                            'product_id' => $item->product_id,
                            'seller_id' => $item->seller_id,
                        ],
                    ],
                    'unit_amount' => $this->convertToStripeAmount($item->price, $item->currency),
                ],
                'quantity' => $item->quantity,
            ];
        }

        try {
            $session = $this->stripe->checkout->sessions->create([
                'payment_method_types' => ['card'],
                'line_items' => $lineItems,
                'mode' => 'payment',
                'success_url' => route('payment.success') . '?session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => route('payment.cancel'),
                'client_reference_id' => $order->id,
                'customer_email' => $order->billing_email,
                'metadata' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                    'user_id' => $order->user_id,
                ],
                'payment_intent_data' => [
                    'metadata' => [
                        'order_id' => $order->id,
                        'order_number' => $order->order_number,
                    ],
                ],
            ]);

            return [
                'id' => $session->id,
                'url' => $session->url,
            ];

        } catch (AuthenticationException $e) {
            throw new \RuntimeException(
                'Stripe authentication failed. Your API keys may be invalid or have been revoked. ' .
                'Please verify your Stripe credentials in the .env file.',
                0,
                $e
            );
        } catch (ApiErrorException $e) {
            // Re-throw with additional context
            throw new ApiErrorException(
                'Stripe API Error: ' . $e->getMessage(),
                $e->getHttpStatus(),
                $e->getHttpBody(),
                $e->getJsonBody(),
                $e->getHttpHeaders(),
                $e->getStripeCode()
            );
        }
    }

    /**
     * Retrieve a Stripe Checkout Session.
     *
     * @param string $sessionId
     * @return \Stripe\Checkout\Session
     * @throws ApiErrorException
     */
    public function retrieveSession(string $sessionId)
    {
        return $this->stripe->checkout->sessions->retrieve($sessionId);
    }

    /**
     * Retrieve a Payment Intent.
     *
     * @param string $paymentIntentId
     * @return \Stripe\PaymentIntent
     * @throws ApiErrorException
     */
    public function retrievePaymentIntent(string $paymentIntentId)
    {
        return $this->stripe->paymentIntents->retrieve($paymentIntentId);
    }

    /**
     * Create a refund for a payment.
     *
     * @param string $paymentIntentId
     * @param int|null $amount Amount in cents (null for full refund)
     * @param string|null $reason
     * @return \Stripe\Refund
     * @throws ApiErrorException
     */
    public function createRefund(string $paymentIntentId, ?int $amount = null, ?string $reason = null)
    {
        $params = [
            'payment_intent' => $paymentIntentId,
        ];

        if ($amount !== null) {
            $params['amount'] = $amount;
        }

        if ($reason !== null) {
            $params['reason'] = $reason;
        }

        return $this->stripe->refunds->create($params);
    }

    /**
     * Convert amount to Stripe format (cents).
     *
     * @param float $amount
     * @param string $currency
     * @return int
     */
    private function convertToStripeAmount(float $amount, string $currency): int
    {
        // Zero-decimal currencies (JPY, KRW, etc.) don't need multiplication
        $zeroDecimalCurrencies = ['BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF'];

        if (in_array(strtoupper($currency), $zeroDecimalCurrencies)) {
            return (int) round($amount);
        }

        // Most currencies use cents (multiply by 100)
        return (int) round($amount * 100);
    }

    /**
     * Convert Stripe amount back to decimal.
     *
     * @param int $amount
     * @param string $currency
     * @return float
     */
    public function convertFromStripeAmount(int $amount, string $currency): float
    {
        $zeroDecimalCurrencies = ['BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF'];

        if (in_array(strtoupper($currency), $zeroDecimalCurrencies)) {
            return (float) $amount;
        }

        return $amount / 100;
    }

    /**
     * Construct webhook event from request.
     *
     * @param string $payload
     * @param string $signature
     * @return \Stripe\Event
     * @throws \UnexpectedValueException
     * @throws \Stripe\Exception\SignatureVerificationException
     */
    public function constructWebhookEvent(string $payload, string $signature)
    {
        return \Stripe\Webhook::constructEvent(
            $payload,
            $signature,
            config('services.stripe.webhook_secret')
        );
    }
}
