<?php

namespace App\Modules\Vendor\Services;

use App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface;
use App\Modules\Vendor\Models\PayoutRecord;
use App\Modules\Vendor\Models\SellerTransaction;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class SellerPaymentService
{
    public function __construct(
        private readonly SellerPaymentRepositoryInterface $paymentRepository
    ) {}

    /**
     * Get transaction by ID.
     */
    public function getTransaction(int $id): ?SellerTransaction
    {
        return $this->paymentRepository->findTransaction($id);
    }

    /**
     * Get transactions for a seller.
     */
    public function getTransactions(int $sellerId, array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return $this->paymentRepository->getTransactionsForSeller($sellerId, $filters, $perPage);
    }

    /**
     * Get payment summary for a seller.
     */
    public function getPaymentSummary(int $sellerId): array
    {
        return $this->paymentRepository->getPayoutSummary($sellerId);
    }

    /**
     * Get payouts for a seller.
     */
    public function getPayouts(int $sellerId, array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return $this->paymentRepository->getPayoutsForSeller($sellerId, $filters, $perPage);
    }

    /**
     * Get available earnings for a seller.
     */
    public function getAvailableEarnings(int $sellerId): float
    {
        return $this->paymentRepository->getAvailableEarnings($sellerId);
    }

    /**
     * Request a withdrawal.
     */
    public function requestWithdrawal(int $sellerId, float $amount, ?string $notes = null): PayoutRecord
    {
        // Validate available balance
        $availableEarnings = $this->paymentRepository->getAvailableEarnings($sellerId);

        if ($amount > $availableEarnings) {
            throw new \Exception('Insufficient available earnings for this withdrawal.');
        }

        // Check minimum withdrawal amount
        $minimumWithdrawal = config('marketplace.payout.minimum_withdrawal', 10.00);
        if ($amount < $minimumWithdrawal) {
            throw new \Exception("Minimum withdrawal amount is {$minimumWithdrawal}.");
        }

        // Check if seller has configured payout settings
        $settings = $this->paymentRepository->getPayoutSettings($sellerId);
        if (! $settings || ! $this->hasValidPayoutMethod($settings)) {
            throw new \Exception('Please configure your payout settings before requesting a withdrawal.');
        }

        // Convert amount to cents if needed (assuming input is in dollars)
        $amountInCents = $amount * 100;

        return $this->paymentRepository->createWithdrawalRequest($sellerId, $amountInCents, $notes);
    }

    /**
     * Get payout settings for a seller.
     */
    public function getPayoutSettings(int $sellerId): array
    {
        $profile = $this->paymentRepository->getPayoutSettings($sellerId);

        if (! $profile) {
            return [
                'payout_method' => null,
                'minimum_payout_amount' => 50,
                'payout_schedule' => 'manual',
                'bank_account_name' => null,
                'bank_name' => null,
                'bank_account_number' => null,
                'bank_routing_number' => null,
                'bank_swift_code' => null,
                'bank_country' => null,
                'paypal_email' => null,
                'stripe_account_id' => null,
                'tax_id' => null,
                'tax_country' => null,
            ];
        }

        $settings = $profile->settings['payout'] ?? [];

        return array_merge([
            'payout_method' => null,
            'minimum_payout_amount' => 50,
            'payout_schedule' => 'manual',
        ], $settings);
    }

    /**
     * Update payout settings for a seller.
     */
    public function updatePayoutSettings(int $sellerId, array $data): bool
    {
        // Validate payout method specific fields
        $this->validatePayoutMethodFields($data);

        return $this->paymentRepository->updatePayoutSettings($sellerId, $data);
    }

    /**
     * Get verification status for a seller's payout settings.
     */
    public function getVerificationStatus(int $sellerId): array
    {
        $settings = $this->paymentRepository->getPayoutSettings($sellerId);

        if (! $settings) {
            return [
                'is_verified' => false,
                'pending_verification' => false,
                'verification_message' => 'Please complete your payout settings.',
            ];
        }

        $payoutSettings = $settings->settings['payout'] ?? [];

        // Check if payout method is configured
        if (empty($payoutSettings['payout_method'])) {
            return [
                'is_verified' => false,
                'pending_verification' => false,
                'verification_message' => 'Please select a payout method.',
            ];
        }

        // Check if the selected method has required fields
        $hasRequiredFields = $this->hasValidPayoutMethod($settings);

        if (! $hasRequiredFields) {
            return [
                'is_verified' => false,
                'pending_verification' => false,
                'verification_message' => 'Please complete all required fields for your payout method.',
            ];
        }

        // For now, consider settings verified if method is configured
        // In production, you might want to add actual verification logic
        return [
            'is_verified' => true,
            'pending_verification' => false,
            'verification_message' => null,
        ];
    }

    /**
     * Get available payout methods.
     */
    public function getAvailablePayoutMethods(): array
    {
        return config('marketplace.payout.methods', ['bank_transfer', 'paypal', 'stripe']);
    }

    /**
     * Check if seller has a valid payout method configured.
     */
    private function hasValidPayoutMethod($settings): bool
    {
        $payoutSettings = $settings->settings['payout'] ?? [];
        $method = $payoutSettings['payout_method'] ?? null;

        if (! $method) {
            return false;
        }

        return match ($method) {
            'bank_transfer' => ! empty($payoutSettings['bank_account_number']) && ! empty($payoutSettings['bank_name']),
            'paypal' => ! empty($payoutSettings['paypal_email']),
            'stripe' => ! empty($payoutSettings['stripe_account_id']),
            default => false,
        };
    }

    /**
     * Validate payout method specific fields.
     */
    private function validatePayoutMethodFields(array $data): void
    {
        $method = $data['payout_method'] ?? null;

        if (! $method) {
            throw new \Exception('Payout method is required.');
        }

        match ($method) {
            'bank_transfer' => $this->validateBankTransferFields($data),
            'paypal' => $this->validatePayPalFields($data),
            'stripe' => null, // Stripe is validated via OAuth
            default => throw new \Exception('Invalid payout method.'),
        };
    }

    /**
     * Validate bank transfer fields.
     */
    private function validateBankTransferFields(array $data): void
    {
        $required = ['bank_account_name', 'bank_name', 'bank_account_number', 'bank_country'];

        foreach ($required as $field) {
            if (empty($data[$field])) {
                throw new \Exception("The {$field} field is required for bank transfer.");
            }
        }
    }

    /**
     * Validate PayPal fields.
     */
    private function validatePayPalFields(array $data): void
    {
        if (empty($data['paypal_email'])) {
            throw new \Exception('PayPal email is required.');
        }

        if (! filter_var($data['paypal_email'], FILTER_VALIDATE_EMAIL)) {
            throw new \Exception('Please provide a valid PayPal email address.');
        }
    }

    /**
     * Get Stripe Connect OAuth URL for a seller.
     */
    public function getStripeConnectUrl(int $sellerId): string
    {
        $clientId = config('services.stripe.client_id');

        if (empty($clientId)) {
            throw new \Exception('Stripe Connect is not configured. Please contact support.');
        }

        $redirectUri = route('seller.payments.stripe.callback');

        $params = http_build_query([
            'response_type' => 'code',
            'client_id' => $clientId,
            'scope' => 'read_write',
            'redirect_uri' => $redirectUri,
            'state' => csrf_token(),
        ]);

        return 'https://connect.stripe.com/oauth/authorize?'.$params;
    }

    /**
     * Connect a Stripe account using OAuth authorization code.
     */
    public function connectStripeAccount(int $sellerId, string $code): void
    {
        $clientId = config('services.stripe.client_id');
        $secretKey = config('services.stripe.secret');

        if (empty($clientId) || empty($secretKey)) {
            throw new \Exception('Stripe Connect is not configured. Please contact support.');
        }

        try {
            // Make POST request to Stripe to exchange code for access token
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, 'https://connect.stripe.com/oauth/token');
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
                'client_id' => $clientId,
                'client_secret' => $secretKey,
                'code' => $code,
                'grant_type' => 'authorization_code',
            ]));
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/x-www-form-urlencoded']);

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            $data = json_decode($response, true);

            if (isset($data['error'])) {
                throw new \Exception($data['error_description'] ?? $data['error']);
            }

            if (! isset($data['stripe_user_id'])) {
                throw new \Exception('Failed to retrieve Stripe account ID.');
            }

            // Save Stripe account ID to seller settings
            $this->paymentRepository->updateStripeAccountId($sellerId, $data['stripe_user_id']);
        } catch (\Exception $e) {
            throw new \Exception('Failed to connect Stripe account: '.$e->getMessage());
        }
    }
}
