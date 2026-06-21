<?php

namespace App\Modules\Order\Services;

use App\Modules\Order\Models\Order;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WompiService
{
    private string $apiBaseUrl;

    private string $checkoutBaseUrl;

    private string $publicKey;

    private string $privateKey;

    private string $webhookSecret;

    private string $integritySecret;

    private bool $isEnabled;

    public function __construct()
    {
        $this->isEnabled = config('services.wompi.enabled', false);
        $this->publicKey = config('services.wompi.public_key', '');
        $this->privateKey = config('services.wompi.private_key', '');
        $this->webhookSecret = config('services.wompi.webhook_secret', '');
        $this->integritySecret = config('services.wompi.integrity_secret', '');

        $mode = config('services.wompi.mode', 'test');

        if ($mode === 'production') {
            $this->apiBaseUrl = 'https://production.wompi.co/v1';
        } else {
            $this->apiBaseUrl = 'https://sandbox.wompi.co/v1';
        }
        $this->checkoutBaseUrl = 'https://checkout.wompi.co/p/';
    }

    public function isEnabled(): bool
    {
        return $this->isEnabled && ! empty($this->privateKey) && ! empty($this->publicKey);
    }

    public function validateConfiguration(): void
    {
        if (empty($this->publicKey)) {
            throw new \RuntimeException(
                'Wompi public key is not configured. Please set WOMPI_PUBLIC_KEY in your .env file.'
            );
        }

        if (empty($this->privateKey)) {
            throw new \RuntimeException(
                'Wompi private key is not configured. Please set WOMPI_PRIVATE_KEY in your .env file.'
            );
        }

        if (str_contains($this->publicKey, 'your_public_key') || str_contains($this->publicKey, 'placeholder')) {
            throw new \RuntimeException(
                'Wompi public key is using a placeholder value. Please set a valid WOMPI_PUBLIC_KEY from your Wompi Dashboard.'
            );
        }

        if (str_contains($this->privateKey, 'your_private_key') || str_contains($this->privateKey, 'placeholder')) {
            throw new \RuntimeException(
                'Wompi private key is using a placeholder value. Please set a valid WOMPI_PRIVATE_KEY from your Wompi Dashboard.'
            );
        }
    }

    public function createCheckoutSession(Order $order): array
    {
        $this->validateConfiguration();

        if ($order->items->isEmpty()) {
            throw new \RuntimeException('Cannot create checkout session for an order with no items.');
        }

        if (empty($order->billing_email)) {
            throw new \RuntimeException('Order is missing required billing email address.');
        }

        $amountInCents = (int) round($order->total * 100);
        $currency = strtoupper(config('services.wompi.currency', 'COP'));
        $reference = $order->order_number;

        $signature = $this->generateIntegritySignature($reference, $amountInCents, $currency);

        $redirectUrl = route('payment.wompi.success').'?reference='.$reference;

        $formParams = [
            'public-key' => $this->publicKey,
            'currency' => $currency,
            'amount-in-cents' => (string) $amountInCents,
            'reference' => $reference,
            'signature:integrity' => $signature,
        ];

        $appUrl = config('app.url', '');
        if (str_starts_with($appUrl, 'https://')) {
            $formParams['redirect-url'] = $redirectUrl;
        }

        $queryParams = [
            'public-key='.urlencode($this->publicKey),
            'currency='.$currency,
            'amount-in-cents='.$amountInCents,
            'reference='.urlencode($reference),
            'signature:integrity='.$signature,
        ];
        if (isset($formParams['redirect-url'])) {
            $queryParams[] = 'redirect-url='.urlencode($redirectUrl);
        }

        $checkoutUrl = $this->checkoutBaseUrl.'?'.implode('&', $queryParams);

        return [
            'id' => $reference,
            'reference' => $reference,
            'url' => $checkoutUrl,
            'form_params' => $formParams,
        ];
    }

    public function generateIntegritySignature(string $reference, int $amountInCents, string $currency): string
    {
        if (empty($this->integritySecret)) {
            throw new \RuntimeException(
                'Wompi integrity secret is not configured. Please set WOMPI_INTEGRITY_SECRET in your .env file.'
            );
        }

        $concatenated = $reference.$amountInCents.$currency.$this->integritySecret;

        return hash('sha256', $concatenated);
    }

    /**
     * Retrieve a transaction by ID.
     */
    public function retrieveTransaction(string $transactionId): ?array
    {
        $this->validateConfiguration();

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer '.$this->privateKey,
            ])->get("{$this->apiBaseUrl}/transactions/{$transactionId}");

            if (! $response->successful()) {
                Log::error('Wompi API error retrieving transaction', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                    'transaction_id' => $transactionId,
                ]);

                return null;
            }

            return $response->json('data');
        } catch (\Exception $e) {
            Log::error('Failed to retrieve Wompi transaction', [
                'error' => $e->getMessage(),
                'transaction_id' => $transactionId,
            ]);

            return null;
        }
    }

    /**
     * Verify webhook signature using the integrity hash.
     *
     * @param  array  $payload  The webhook payload data
     * @param  string  $signature  The signature from the webhook header
     */
    public function verifyWebhookSignature(array $payload, string $signature): bool
    {
        if (empty($this->webhookSecret)) {
            Log::warning('Wompi webhook secret is not configured, skipping signature verification.');

            return true;
        }

        // Wompi webhook integrity verification
        // The signature is computed as SHA-256 of concatenated properties using the events key
        $properties = [
            $payload['transaction']['id'] ?? '',
            $payload['transaction']['status'] ?? '',
            $payload['transaction']['amount_in_cents'] ?? '',
            $payload['transaction']['reference'] ?? '',
            $payload['transaction']['currency'] ?? '',
        ];

        $concatenated = implode('', $properties).$this->webhookSecret;
        $computedHash = hash('sha256', $concatenated);

        return hash_equals($computedHash, $signature);
    }

    /**
     * Get the public key for frontend usage.
     */
    public function getPublicKey(): string
    {
        return $this->publicKey;
    }

    /**
     * Get the base URL for frontend checkout.
     */
    public function getBaseUrl(): string
    {
        return $this->apiBaseUrl;
    }

    /**
     * Convert amount to Wompi format (cents).
     */
    public function convertToWompiAmount(float $amount): int
    {
        return (int) round($amount * 100);
    }

    /**
     * Convert Wompi amount back to decimal.
     */
    public function convertFromWompiAmount(int $amountInCents): float
    {
        return $amountInCents / 100;
    }
}
