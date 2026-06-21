<?php

namespace App\Modules\Api\Contracts;

/**
 * License Activation Service Interface
 * 
 * Defines the contract for license activation business logic.
 * Implementations handle validation, activation limits, domain binding,
 * and response formatting for the license activation API.
 * 
 * @see \App\Modules\Api\Services\LicenseActivationService
 */
interface LicenseActivationServiceInterface
{
    /**
     * Activate a license key.
     * 
     * This method handles the complete license activation workflow:
     * 1. Validates the license key exists
     * 2. Checks order status is completed
     * 3. Verifies license is not refunded
     * 4. Checks activation limits
     * 5. Handles domain binding if provided
     * 6. Records the activation
     * 
     * @param string $licenseKey The license key to activate (35 chars)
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
    ): array;

    /**
     * Deactivate a license for a specific domain.
     * 
     * @param string $licenseKey The license key
     * @param string $domain The domain to deactivate
     * @return array{success: bool, data?: array, error?: string, code?: int}
     */
    public function deactivateLicense(string $licenseKey, string $domain): array;

    /**
     * Get activation status for a license.
     * 
     * Returns information about the license including:
     * - License details (type, product)
     * - Activation count and limit
     * - Active domains
     * - Activation history
     * 
     * @param string $licenseKey The license key to check
     * @return array{success: bool, data?: array, error?: string, code?: int}
     */
    public function getActivationStatus(string $licenseKey): array;

    /**
     * Check if a license can be activated.
     * 
     * Performs pre-activation checks without actually activating.
     * Useful for UI validation before showing activation form.
     * 
     * @param string $licenseKey The license key to check
     * @param string|null $domain Optional domain to check
     * @return array{can_activate: bool, reason?: string, remaining?: int}
     */
    public function canActivate(string $licenseKey, ?string $domain = null): array;
}
