<?php

namespace App\Modules\Download\Services;

use App\Modules\Download\Contracts\DownloadServiceInterface;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\ProductFile;
use App\Modules\User\Models\User;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;

class DownloadService implements DownloadServiceInterface
{
    /**
     * Generate a secure download URL for a purchased product.
     *
     * @param OrderItem $orderItem
     * @param User $user
     * @return array{url: string, expires_at: string}
     * @throws \Exception
     */
    public function generateDownloadUrl(OrderItem $orderItem, User $user): array
    {
        // Verify user can download
        if (!$this->canUserDownload($orderItem, $user)) {
            throw new \Exception('You do not have permission to download this product.');
        }

        // Check if download is available
        if (!$orderItem->canDownload()) {
            if ($orderItem->download_limit && $orderItem->download_count >= $orderItem->download_limit) {
                throw new \Exception('Download limit reached for this product.');
            }
            
            if ($orderItem->download_expires_at && now()->isAfter($orderItem->download_expires_at)) {
                throw new \Exception('Download link has expired.');
            }
            
            throw new \Exception('This product is not available for download.');
        }

        // Get active product file
        $productFile = ProductFile::where('product_id', $orderItem->product_id)
            ->where('is_active', true)
            ->latest()
            ->first();

        if (!$productFile) {
            throw new \Exception('Product file not found.');
        }

        // Check if file exists in storage
        if (!Storage::disk('private')->exists($productFile->storage_path)) {
            throw new \Exception('Product file is temporarily unavailable. Please contact support.');
        }

        // Generate signed URL (expires in 1 hour)
        $expiresAt = now()->addHour();
        $signedUrl = URL::temporarySignedRoute(
            'download.file',
            $expiresAt,
            [
                'orderItem' => $orderItem->id,
                'productFile' => $productFile->id,
            ]
        );

        return [
            'url' => $signedUrl,
            'expires_at' => $expiresAt->toIso8601String(),
            'file_size' => $productFile->file_size,
            'version' => $productFile->version,
        ];
    }

    /**
     * Verify if a user can download a specific order item.
     *
     * @param OrderItem $orderItem
     * @param User $user
     * @return bool
     */
    public function canUserDownload(OrderItem $orderItem, User $user): bool
    {
        // Check if order belongs to user
        $order = $orderItem->order;
        
        if ($order->user_id !== $user->id) {
            return false;
        }

        // Check if order is completed
        if (!$order->isCompleted()) {
            return false;
        }

        // Check if item is downloadable
        if (!$orderItem->isDownloadable()) {
            return false;
        }

        return true;
    }

    /**
     * Record a download attempt for an order item.
     *
     * @param OrderItem $orderItem
     * @return void
     */
    public function recordDownload(OrderItem $orderItem): void
    {
        $orderItem->incrementDownloadCount();
    }

    /**
     * Get download statistics for an order item.
     *
     * @param OrderItem $orderItem
     * @return array
     */
    public function getDownloadStats(OrderItem $orderItem): array
    {
        return [
            'download_count' => $orderItem->download_count,
            'download_limit' => $orderItem->download_limit,
            'download_expires_at' => $orderItem->download_expires_at?->toIso8601String(),
            'downloads_remaining' => $orderItem->download_limit 
                ? max(0, $orderItem->download_limit - $orderItem->download_count)
                : null,
            'can_download' => $orderItem->canDownload(),
        ];
    }
}
