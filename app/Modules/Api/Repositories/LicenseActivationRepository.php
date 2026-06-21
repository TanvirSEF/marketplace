<?php

namespace App\Modules\Api\Repositories;

use App\Modules\Api\Contracts\LicenseActivationRepositoryInterface;
use App\Modules\Api\Models\LicenseActivation;
use App\Modules\Order\Models\OrderItem;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * License Activation Repository
 * 
 * Handles all database operations for license activation tracking.
 * Provides methods for finding licenses, tracking activations, and
 * logging activation attempts for audit purposes.
 * 
 * @see \App\Modules\Api\Contracts\LicenseActivationRepositoryInterface
 */
class LicenseActivationRepository implements LicenseActivationRepositoryInterface
{
    /**
     * Find an order item by its license key.
     * 
     * @param string $licenseKey The license key to search for
     * @return OrderItem|null The order item or null if not found
     */
    public function findByLicenseKey(string $licenseKey): ?OrderItem
    {
        return OrderItem::with(['order', 'product'])
            ->where('license_key', strtoupper($licenseKey))
            ->first();
    }

    /**
     * Check if a license key exists in the system.
     * 
     * @param string $licenseKey The license key to check
     * @return bool True if exists, false otherwise
     */
    public function licenseKeyExists(string $licenseKey): bool
    {
        return OrderItem::where('license_key', strtoupper($licenseKey))->exists();
    }

    /**
     * Get all activations for a specific order item.
     * 
     * @param int $orderItemId The order item ID
     * @return Collection<LicenseActivation>
     */
    public function getActivationsForOrderItem(int $orderItemId): Collection
    {
        return LicenseActivation::where('order_item_id', $orderItemId)
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Get active activations for a specific order item.
     * 
     * @param int $orderItemId The order item ID
     * @return Collection<LicenseActivation>
     */
    public function getActiveActivations(int $orderItemId): Collection
    {
        return LicenseActivation::where('order_item_id', $orderItemId)
            ->where('status', 'active')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Get active activation count for an order item.
     * 
     * @param int $orderItemId The order item ID
     * @return int Number of active activations
     */
    public function getActiveActivationCount(int $orderItemId): int
    {
        return LicenseActivation::where('order_item_id', $orderItemId)
            ->where('status', 'active')
            ->count();
    }

    /**
     * Check if a domain is already activated for an order item.
     * 
     * @param int $orderItemId The order item ID
     * @param string $domain The domain to check
     * @return bool True if domain is already activated
     */
    public function isDomainActivated(int $orderItemId, string $domain): bool
    {
        return LicenseActivation::where('order_item_id', $orderItemId)
            ->where('domain', strtolower($domain))
            ->where('status', 'active')
            ->exists();
    }

    /**
     * Get activation for a specific domain.
     * 
     * @param int $orderItemId The order item ID
     * @param string $domain The domain to find
     * @return LicenseActivation|null
     */
    public function getActivationForDomain(int $orderItemId, string $domain): ?LicenseActivation
    {
        return LicenseActivation::where('order_item_id', $orderItemId)
            ->where('domain', strtolower($domain))
            ->where('status', 'active')
            ->first();
    }

    /**
     * Create a new activation record.
     * 
     * @param array $data Activation data
     * @return LicenseActivation The created activation
     */
    public function createActivation(array $data): LicenseActivation
    {
        return LicenseActivation::create([
            'order_item_id' => $data['order_item_id'],
            'license_key' => strtoupper($data['license_key']),
            'domain' => isset($data['domain']) ? strtolower($data['domain']) : null,
            'ip_address' => $data['ip_address'],
            'user_agent' => $data['user_agent'] ?? null,
            'status' => 'active',
        ]);
    }

    /**
     * Deactivate a specific activation.
     * 
     * @param int $activationId The activation ID to deactivate
     * @return bool True if successful
     */
    public function deactivateActivation(int $activationId): bool
    {
        return LicenseActivation::where('id', $activationId)
            ->where('status', 'active')
            ->update([
                'status' => 'deactivated',
                'deactivated_at' => now(),
            ]) > 0;
    }

    /**
     * Deactivate all activations for an order item.
     * 
     * @param int $orderItemId The order item ID
     * @return int Number of activations deactivated
     */
    public function deactivateAllForOrderItem(int $orderItemId): int
    {
        return LicenseActivation::where('order_item_id', $orderItemId)
            ->where('status', 'active')
            ->update([
                'status' => 'deactivated',
                'deactivated_at' => now(),
            ]);
    }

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
    ): void {
        Log::channel('license-activations')->info('License activation attempt', [
            'license_key' => strtoupper($licenseKey),
            'domain' => $domain ? strtolower($domain) : null,
            'ip_address' => $ipAddress,
            'user_agent' => $userAgent,
            'success' => $success,
            'error_message' => $errorMessage,
            'timestamp' => now()->toIso8601String(),
        ]);
    }

    /**
     * Get the maximum allowed activations for a product.
     * This checks product settings or returns default.
     * 
     * @param int $orderItemId The order item ID
     * @return int Maximum activations allowed (0 = unlimited)
     */
    public function getMaxActivations(int $orderItemId): int
    {
        $orderItem = OrderItem::with('product')->find($orderItemId);
        
        if (!$orderItem || !$orderItem->product) {
            return 1; // Default to single activation
        }

        // Check if product has a max_activations setting
        // This could be stored in product metadata or a dedicated column
        $productSettings = $orderItem->product->settings ?? [];
        
        return $productSettings['max_activations'] ?? 1;
    }
}
