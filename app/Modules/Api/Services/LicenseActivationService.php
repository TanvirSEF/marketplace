<?php

namespace App\Modules\Api\Services;

use App\Modules\Api\Contracts\LicenseActivationRepositoryInterface;
use App\Modules\Api\Contracts\LicenseActivationServiceInterface;
use App\Modules\Order\Models\OrderItem;

/**
 * License Activation Service
 * 
 * Handles business logic for license activation, including:
 * - License key validation
 * - Order status verification
 * - Activation limit enforcement
 * - Domain binding
 * - Response formatting
 * 
 * This service is used by software applications to verify and activate
 * licenses for purchased products. Sellers can integrate this API into
 * their applications to enforce license compliance.
 * 
 * @see \App\Modules\Api\Http\Controllers\LicenseActivationController
 * @see \App\Modules\Api\Contracts\LicenseActivationServiceInterface
 */
class LicenseActivationService implements LicenseActivationServiceInterface
{
    /**
     * Create a new service instance.
     */
    public function __construct(
        protected LicenseActivationRepositoryInterface $repository
    ) {}

    /**
     * Activate a license key.
     * 
     * @param string $licenseKey The license key to activate
     * @param string|null $domain Optional domain for domain-licensed products
     * @param string $ipAddress The IP address of the activation request
     * @param string|null $userAgent The user agent of the request
     * @return array{success: bool, data?: array, error?: string, code?: int}
     */
    public function activateLicense(
        string $licenseKey,
        ?string $domain,
        string $ipAddress,
        ?string $userAgent
    ): array {
        // 1. Find the license key
        $orderItem = $this->repository->findByLicenseKey($licenseKey);

        if (!$orderItem) {
            $this->repository->logActivationAttempt(
                $licenseKey,
                $domain,
                $ipAddress,
                $userAgent,
                false,
                'License key not found'
            );

            return [
                'success' => false,
                'error' => 'License key not found',
                'code' => 404,
            ];
        }

        // 2. Check order status
        if (!$orderItem->order || !$orderItem->order->isCompleted()) {
            $this->repository->logActivationAttempt(
                $licenseKey,
                $domain,
                $ipAddress,
                $userAgent,
                false,
                'Order not completed'
            );

            return [
                'success' => false,
                'error' => 'This license is not yet available. Order status: ' . $orderItem->order?->status ?? 'unknown',
                'code' => 403,
            ];
        }

        // 3. Check for refunds
        if ($orderItem->refunded_at !== null) {
            $this->repository->logActivationAttempt(
                $licenseKey,
                $domain,
                $ipAddress,
                $userAgent,
                false,
                'License refunded'
            );

            return [
                'success' => false,
                'error' => 'This license has been refunded',
                'code' => 403,
            ];
        }

        // 4. Check activation limits
        $maxActivations = $this->repository->getMaxActivations($orderItem->id);
        $currentActivations = $this->repository->getActiveActivationCount($orderItem->id);

        // 5. If domain is provided, check if it's already activated
        if ($domain) {
            $existingActivation = $this->repository->getActivationForDomain($orderItem->id, $domain);
            
            if ($existingActivation) {
                // Domain already activated - return success with existing activation info
                return [
                    'success' => true,
                    'data' => $this->formatActivationData($orderItem, $existingActivation, $maxActivations, $currentActivations),
                    'message' => 'Domain already activated',
                ];
            }
        }

        // 6. Check if we've reached the activation limit
        if ($maxActivations > 0 && $currentActivations >= $maxActivations) {
            $this->repository->logActivationAttempt(
                $licenseKey,
                $domain,
                $ipAddress,
                $userAgent,
                false,
                'Activation limit reached'
            );

            return [
                'success' => false,
                'error' => 'Activation limit reached. Maximum ' . $maxActivations . ' activation(s) allowed.',
                'code' => 409,
            ];
        }

        // 7. Create the activation
        $activation = $this->repository->createActivation([
            'order_item_id' => $orderItem->id,
            'license_key' => $licenseKey,
            'domain' => $domain,
            'ip_address' => $ipAddress,
            'user_agent' => $userAgent,
        ]);

        // 8. Log successful activation
        $this->repository->logActivationAttempt(
            $licenseKey,
            $domain,
            $ipAddress,
            $userAgent,
            true,
            null
        );

        // 9. Update the order item's license_activated_at if this is the first activation
        if (!$orderItem->license_activated_at) {
            $orderItem->update(['license_activated_at' => now()]);
        }

        return [
            'success' => true,
            'data' => $this->formatActivationData($orderItem, $activation, $maxActivations, $currentActivations + 1),
        ];
    }

    /**
     * Deactivate a license for a specific domain.
     * 
     * @param string $licenseKey The license key
     * @param string $domain The domain to deactivate
     * @return array{success: bool, data?: array, error?: string, code?: int}
     */
    public function deactivateLicense(string $licenseKey, string $domain): array
    {
        // Find the license key
        $orderItem = $this->repository->findByLicenseKey($licenseKey);

        if (!$orderItem) {
            return [
                'success' => false,
                'error' => 'License key not found',
                'code' => 404,
            ];
        }

        // Find the activation for this domain
        $activation = $this->repository->getActivationForDomain($orderItem->id, $domain);

        if (!$activation) {
            return [
                'success' => false,
                'error' => 'No active activation found for this domain',
                'code' => 404,
            ];
        }

        // Deactivate
        $this->repository->deactivateActivation($activation->id);

        return [
            'success' => true,
            'data' => [
                'license_key' => $orderItem->license_key,
                'domain' => $domain,
                'deactivated_at' => now()->toIso8601String(),
            ],
        ];
    }

    /**
     * Get activation status for a license.
     * 
     * @param string $licenseKey The license key to check
     * @return array{success: bool, data?: array, error?: string, code?: int}
     */
    public function getActivationStatus(string $licenseKey): array
    {
        // Find the license key
        $orderItem = $this->repository->findByLicenseKey($licenseKey);

        if (!$orderItem) {
            return [
                'success' => false,
                'error' => 'License key not found',
                'code' => 404,
            ];
        }

        // Get activation info
        $maxActivations = $this->repository->getMaxActivations($orderItem->id);
        $currentActivations = $this->repository->getActiveActivationCount($orderItem->id);
        $activations = $this->repository->getActiveActivations($orderItem->id);

        return [
            'success' => true,
            'data' => [
                'license_key' => $orderItem->license_key,
                'license_type' => $orderItem->license_type,
                'product' => [
                    'id' => $orderItem->product_id,
                    'name' => $orderItem->product_title,
                    'version' => $orderItem->product_version,
                ],
                'activation_status' => [
                    'is_activated' => $currentActivations > 0,
                    'activated_at' => $orderItem->license_activated_at?->toIso8601String(),
                    'current_activations' => $currentActivations,
                    'max_activations' => $maxActivations > 0 ? $maxActivations : 'unlimited',
                    'remaining_activations' => $maxActivations > 0 ? max(0, $maxActivations - $currentActivations) : 'unlimited',
                ],
                'active_domains' => $activations->map(fn ($a) => [
                    'domain' => $a->domain,
                    'activated_at' => $a->created_at->toIso8601String(),
                    'ip_address' => $a->ip_address,
                ])->toArray(),
                'support' => [
                    'active' => $orderItem->isSupportActive(),
                    'until' => $orderItem->support_until?->toIso8601String(),
                ],
            ],
        ];
    }

    /**
     * Check if a license can be activated.
     * 
     * @param string $licenseKey The license key to check
     * @param string|null $domain Optional domain to check
     * @return array{can_activate: bool, reason?: string, remaining?: int}
     */
    public function canActivate(string $licenseKey, ?string $domain = null): array
    {
        // Find the license key
        $orderItem = $this->repository->findByLicenseKey($licenseKey);

        if (!$orderItem) {
            return [
                'can_activate' => false,
                'reason' => 'License key not found',
            ];
        }

        // Check order status
        if (!$orderItem->order || !$orderItem->order->isCompleted()) {
            return [
                'can_activate' => false,
                'reason' => 'Order not completed',
            ];
        }

        // Check for refunds
        if ($orderItem->refunded_at !== null) {
            return [
                'can_activate' => false,
                'reason' => 'License has been refunded',
            ];
        }

        // Get activation info
        $maxActivations = $this->repository->getMaxActivations($orderItem->id);
        $currentActivations = $this->repository->getActiveActivationCount($orderItem->id);

        // If domain is provided and already activated, it can be "activated" again (idempotent)
        if ($domain && $this->repository->isDomainActivated($orderItem->id, $domain)) {
            return [
                'can_activate' => true,
                'reason' => 'Domain already activated',
                'remaining' => $maxActivations > 0 ? max(0, $maxActivations - $currentActivations) : null,
            ];
        }

        // Check activation limit
        if ($maxActivations > 0 && $currentActivations >= $maxActivations) {
            return [
                'can_activate' => false,
                'reason' => 'Activation limit reached',
                'remaining' => 0,
            ];
        }

        return [
            'can_activate' => true,
            'remaining' => $maxActivations > 0 ? max(0, $maxActivations - $currentActivations) : null,
        ];
    }

    /**
     * Format the activation response data.
     * 
     * @param OrderItem $orderItem The order item
     * @param mixed $activation The activation record
     * @param int $maxActivations Maximum activations allowed
     * @param int $currentActivations Current activation count
     * @return array
     */
    protected function formatActivationData(
        OrderItem $orderItem,
        $activation,
        int $maxActivations,
        int $currentActivations
    ): array {
        return [
            'license_key' => $orderItem->license_key,
            'license_type' => $orderItem->license_type,
            'product' => [
                'id' => $orderItem->product_id,
                'name' => $orderItem->product_title,
                'slug' => $orderItem->product_slug,
                'version' => $orderItem->product_version,
            ],
            'activation' => [
                'id' => $activation->id,
                'domain' => $activation->domain,
                'activated_at' => $activation->created_at->toIso8601String(),
                'ip_address' => $activation->ip_address,
            ],
            'activations' => [
                'current' => $currentActivations,
                'max' => $maxActivations > 0 ? $maxActivations : 'unlimited',
                'remaining' => $maxActivations > 0 ? max(0, $maxActivations - $currentActivations) : 'unlimited',
            ],
            'support' => [
                'active' => $orderItem->isSupportActive(),
                'until' => $orderItem->support_until?->toIso8601String(),
            ],
        ];
    }
}
