<?php

namespace App\Modules\Api\Contracts;

use App\Modules\Api\Models\LicenseActivation;
use App\Modules\Order\Models\OrderItem;
use Illuminate\Database\Eloquent\Collection;

/**
 * License Activation Repository Interface
 * 
 * Defines the contract for license activation data operations.
 * Implementations handle all database interactions for license
 * activation tracking and verification.
 * 
 * @see \App\Modules\Api\Repositories\LicenseActivationRepository
 */
interface LicenseActivationRepositoryInterface
{
    /**
     * Find an order item by its license key.
     * 
     * @param string $licenseKey The license key to search for
     * @return OrderItem|null The order item or null if not found
     */
    public function findByLicenseKey(string $licenseKey): ?OrderItem;

    /**
     * Check if a license key exists in the system.
     * 
     * @param string $licenseKey The license key to check
     * @return bool True if exists, false otherwise
     */
    public function licenseKeyExists(string $licenseKey): bool;

    /**
     * Get all activations for a specific order item.
     * 
     * @param int $orderItemId The order item ID
     * @return Collection<LicenseActivation>
     */
    public function getActivationsForOrderItem(int $orderItemId): Collection;

    /**
     * Get active activations for a specific order item.
     * 
     * @param int $orderItemId The order item ID
     * @return Collection<LicenseActivation>
     */
    public function getActiveActivations(int $orderItemId): Collection;

    /**
     * Get active activation count for an order item.
     * 
     * @param int $orderItemId The order item ID
     * @return int Number of active activations
     */
    public function getActiveActivationCount(int $orderItemId): int;

    /**
     * Check if a domain is already activated for an order item.
     * 
     * @param int $orderItemId The order item ID
     * @param string $domain The domain to check
     * @return bool True if domain is already activated
     */
    public function isDomainActivated(int $orderItemId, string $domain): bool;

    /**
     * Get activation for a specific domain.
     * 
     * @param int $orderItemId The order item ID
     * @param string $domain The domain to find
     * @return LicenseActivation|null
     */
    public function getActivationForDomain(int $orderItemId, string $domain): ?LicenseActivation;

    /**
     * Create a new activation record.
     * 
     * @param array $data Activation data (order_item_id, license_key, domain, ip_address, user_agent)
     * @return LicenseActivation The created activation
     */
    public function createActivation(array $data): LicenseActivation;

    /**
     * Deactivate a specific activation.
     * 
     * @param int $activationId The activation ID to deactivate
     * @return bool True if successful
     */
    public function deactivateActivation(int $activationId): bool;

    /**
     * Deactivate all activations for an order item.
     * 
     * @param int $orderItemId The order item ID
     * @return int Number of activations deactivated
     */
    public function deactivateAllForOrderItem(int $orderItemId): int;

    /**
     * Log an activation attempt for audit purposes.
     * 
     * @param string $licenseKey The license key attempted
     * @param string|null $domain The domain provided
     * @param string $ipAddress The IP address
     * @param string|null $userAgent The user agent
     * @param bool $success Whether the attempt was successful
     * @param string|null $errorMessage Error message if failed
     * @return void
     */
    public function logActivationAttempt(
        string $licenseKey,
        ?string $domain,
        string $ipAddress,
        ?string $userAgent,
        bool $success,
        ?string $errorMessage = null
    ): void;

    /**
     * Get the maximum allowed activations for a product.
     * This checks product settings or returns default.
     * 
     * @param int $orderItemId The order item ID
     * @return int Maximum activations allowed (0 = unlimited)
     */
    public function getMaxActivations(int $orderItemId): int;
}
