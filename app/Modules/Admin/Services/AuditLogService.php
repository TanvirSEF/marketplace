<?php

namespace App\Modules\Admin\Services;

use App\Modules\Admin\Models\AuditLog;
use Illuminate\Http\Request;

class AuditLogService
{
    /**
     * Log an admin action.
     *
     * @param int $adminId
     * @param string $action
     * @param string|null $description
     * @param mixed|null $subject
     * @param array|null $changes
     * @param Request|null $request
     * @return AuditLog
     */
    public function log(
        int $adminId,
        string $action,
        ?string $description = null,
        mixed $subject = null,
        ?array $changes = null,
        ?Request $request = null
    ): AuditLog {
        $logData = [
            'admin_id' => $adminId,
            'action' => $action,
            'description' => $description,
            'changes' => $changes,
        ];

        // Set subject if provided
        if ($subject) {
            $logData['subject_type'] = get_class($subject);
            $logData['subject_id'] = $subject->id;
        }

        // Set request metadata if provided
        if ($request) {
            $logData['ip_address'] = $request->ip();
            $logData['user_agent'] = $request->userAgent();
        }

        return AuditLog::create($logData);
    }

    /**
     * Log a seller approval.
     */
    public function logSellerApproval(int $adminId, object $sellerProfile, ?Request $request = null): AuditLog
    {
        return $this->log(
            $adminId,
            'approve_seller',
            "Approved seller application for user ID: {$sellerProfile->user_id}",
            $sellerProfile,
            [
                'status' => [
                    'old' => $sellerProfile->status,
                    'new' => 'approved',
                ],
            ],
            $request
        );
    }

    /**
     * Log a seller rejection.
     */
    public function logSellerRejection(int $adminId, object $sellerProfile, string $reason, ?Request $request = null): AuditLog
    {
        return $this->log(
            $adminId,
            'reject_seller',
            "Rejected seller application for user ID: {$sellerProfile->user_id}. Reason: {$reason}",
            $sellerProfile,
            [
                'status' => [
                    'old' => $sellerProfile->status,
                    'new' => 'rejected',
                ],
                'rejection_reason' => $reason,
            ],
            $request
        );
    }

    /**
     * Log a seller suspension.
     */
    public function logSellerSuspension(int $adminId, object $sellerProfile, string $reason, ?Request $request = null): AuditLog
    {
        return $this->log(
            $adminId,
            'suspend_seller',
            "Suspended seller ID: {$sellerProfile->user_id}. Reason: {$reason}",
            $sellerProfile,
            [
                'status' => [
                    'old' => $sellerProfile->status,
                    'new' => 'suspended',
                ],
                'suspension_reason' => $reason,
            ],
            $request
        );
    }

    /**
     * Log a product approval.
     */
    public function logProductApproval(int $adminId, object $product, bool $isFeatured = false, ?Request $request = null): AuditLog
    {
        $description = "Approved product ID: {$product->id} ({$product->title})";
        if ($isFeatured) {
            $description .= ' and marked as featured';
        }

        return $this->log(
            $adminId,
            'approve_product',
            $description,
            $product,
            [
                'status' => [
                    'old' => $product->status,
                    'new' => 'published',
                ],
                'is_featured' => [
                    'old' => $product->is_featured,
                    'new' => $isFeatured,
                ],
            ],
            $request
        );
    }

    /**
     * Log a product rejection.
     */
    public function logProductRejection(int $adminId, object $product, string $reason, ?Request $request = null): AuditLog
    {
        return $this->log(
            $adminId,
            'reject_product',
            "Rejected product ID: {$product->id} ({$product->title}). Reason: {$reason}",
            $product,
            [
                'status' => [
                    'old' => $product->status,
                    'new' => 'rejected',
                ],
                'rejection_reason' => $reason,
            ],
            $request
        );
    }

    /**
     * Log a product suspension.
     */
    public function logProductSuspension(int $adminId, object $product, string $reason, ?Request $request = null): AuditLog
    {
        return $this->log(
            $adminId,
            'suspend_product',
            "Suspended product ID: {$product->id} ({$product->title}). Reason: {$reason}",
            $product,
            [
                'status' => [
                    'old' => $product->status,
                    'new' => 'disabled',
                ],
                'suspension_reason' => $reason,
            ],
            $request
        );
    }

    /**
     * Log a product reactivation.
     */
    public function logProductReactivation(int $adminId, object $product, ?Request $request = null): AuditLog
    {
        return $this->log(
            $adminId,
            'reactivate_product',
            "Reactivated product ID: {$product->id} ({$product->title})",
            $product,
            [
                'status' => [
                    'old' => 'disabled',
                    'new' => 'published',
                ],
                'suspension_reason' => [
                    'old' => $product->suspension_reason,
                    'new' => null,
                ],
            ],
            $request
        );
    }

    /**
     * Log a product deletion.
     */
    public function logProductDeletion(int $adminId, object $product, ?Request $request = null): AuditLog
    {
        return $this->log(
            $adminId,
            'delete_product',
            "Deleted product ID: {$product->id} ({$product->title})",
            $product,
            [
                'deleted_data' => [
                    'id' => $product->id,
                    'title' => $product->title,
                    'seller_id' => $product->seller_id,
                    'price' => $product->price,
                    'status' => $product->status,
                ],
            ],
            $request
        );
    }

    /**
     * Log a user status change (ban/activate).
     */
    public function logUserStatusChange(int $adminId, object $user, string $newStatus, ?Request $request = null): AuditLog
    {
        $action = $newStatus === 'banned' ? 'ban_user' : 'activate_user';
        $description = ucfirst($newStatus) . " user ID: {$user->id} ({$user->email})";

        return $this->log(
            $adminId,
            $action,
            $description,
            $user,
            [
                'status' => [
                    'old' => $user->status,
                    'new' => $newStatus,
                ],
            ],
            $request
        );
    }

    /**
     * Log a user deletion.
     */
    public function logUserDeletion(int $adminId, object $user, ?Request $request = null): AuditLog
    {
        return $this->log(
            $adminId,
            'delete_user',
            "Deleted user ID: {$user->id} ({$user->email})",
            $user,
            [
                'deleted_data' => [
                    'id' => $user->id,
                    'email' => $user->email,
                    'name' => $user->name,
                ],
            ],
            $request
        );
    }

    /**
     * Log a payout creation.
     */
    public function logPayoutCreation(int $adminId, object $payout, ?Request $request = null): AuditLog
    {
        return $this->log(
            $adminId,
            'create_payout',
            "Created payout ID: {$payout->id} for seller ID: {$payout->seller_id} (Amount: {$payout->amount})",
            $payout,
            [
                'amount' => $payout->amount,
                'currency' => $payout->currency,
                'notes' => $payout->notes,
            ],
            $request
        );
    }

    /**
     * Log a payout status change.
     */
    public function logPayoutStatusChange(int $adminId, object $payout, string $newStatus, ?string $reference = null, ?string $reason = null, ?Request $request = null): AuditLog
    {
        $action = "payout_{$newStatus}";
        $description = ucfirst($newStatus) . " payout ID: {$payout->id}";

        $changes = [
            'status' => [
                'old' => $payout->status,
                'new' => $newStatus,
            ],
        ];

        if ($reference) {
            $changes['transaction_reference'] = $reference;
            $description .= " with reference: {$reference}";
        }

        if ($reason) {
            $changes['failure_reason'] = $reason;
            $description .= ". Reason: {$reason}";
        }

        return $this->log(
            $adminId,
            $action,
            $description,
            $payout,
            $changes,
            $request
        );
    }
}
