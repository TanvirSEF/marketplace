<?php

namespace App\Modules\Download\Contracts;

use App\Modules\Order\Models\OrderItem;
use App\Modules\User\Models\User;

interface DownloadServiceInterface
{
    /**
     * Generate a secure download URL for a purchased product.
     *
     * @param OrderItem $orderItem
     * @param User $user
     * @return array{url: string, expires_at: string}
     * @throws \Exception
     */
    public function generateDownloadUrl(OrderItem $orderItem, User $user): array;

    /**
     * Verify if a user can download a specific order item.
     *
     * @param OrderItem $orderItem
     * @param User $user
     * @return bool
     */
    public function canUserDownload(OrderItem $orderItem, User $user): bool;

    /**
     * Record a download attempt for an order item.
     *
     * @param OrderItem $orderItem
     * @return void
     */
    public function recordDownload(OrderItem $orderItem): void;

    /**
     * Get download statistics for an order item.
     *
     * @param OrderItem $orderItem
     * @return array
     */
    public function getDownloadStats(OrderItem $orderItem): array;
}
