<?php

namespace App\Modules\Vendor\Models;

use App\Modules\User\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SellerTransaction extends Model
{
    use HasFactory;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'seller_transactions';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'seller_id',
        'type',
        'amount',
        'currency',
        'status',
        'description',
        'reference_type',
        'reference_id',
        'order_item_id',
        'payout_id',
        'processed_at',
        'clears_at',
        'metadata',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'amount' => 'decimal:2',
        'processed_at' => 'datetime',
        'clears_at' => 'datetime',
        'metadata' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Transaction types
     */
    public const TYPE_SALE = 'sale';

    public const TYPE_REFUND = 'refund';

    public const TYPE_PAYOUT = 'payout';

    public const TYPE_ADJUSTMENT = 'adjustment';

    /**
     * Transaction statuses
     */
    public const STATUS_PENDING = 'pending';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_FAILED = 'failed';

    public const STATUS_CANCELLED = 'cancelled';

    /**
     * Get the seller that owns this transaction.
     */
    public function seller(): BelongsTo
    {
        return $this->belongsTo(SellerProfile::class, 'seller_id', 'user_id');
    }

    /**
     * Get the user/seller that owns this transaction.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    /**
     * Get the payout associated with this transaction.
     */
    public function payout(): BelongsTo
    {
        return $this->belongsTo(PayoutRecord::class, 'payout_id');
    }

    /**
     * Check if transaction increases seller earnings.
     */
    public function isCredit(): bool
    {
        return in_array($this->type, [self::TYPE_SALE, self::TYPE_ADJUSTMENT]);
    }

    /**
     * Check if transaction decreases seller earnings.
     */
    public function isDebit(): bool
    {
        return in_array($this->type, [self::TYPE_REFUND, self::TYPE_PAYOUT]);
    }

    /**
     * Check if transaction is completed.
     */
    public function isCompleted(): bool
    {
        return $this->status === self::STATUS_COMPLETED;
    }

    /**
     * Check if transaction is pending.
     */
    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    /**
     * Check if the transaction clearing period has passed.
     */
    public function isCleared(): bool
    {
        if (! $this->clears_at) {
            return true;
        }

        return now()->isAfter($this->clears_at);
    }

    /**
     * Scope transactions that have passed their clearing period.
     */
    public function scopeCleared($query)
    {
        $query->where(function ($q) {
            $q->whereNull('clears_at')
                ->orWhere('clears_at', '<=', now());
        });
    }

    /**
     * Scope transactions still within the clearing period.
     */
    public function scopeInClearing($query)
    {
        $query->whereNotNull('clears_at')
            ->where('clears_at', '>', now());
    }

    /**
     * Scope to only include sales.
     */
    public function scopeSales($query)
    {
        return $query->where('type', self::TYPE_SALE);
    }

    /**
     * Scope to only include payouts.
     */
    public function scopePayouts($query)
    {
        return $query->where('type', self::TYPE_PAYOUT);
    }

    /**
     * Scope to only include refunds.
     */
    public function scopeRefunds($query)
    {
        return $query->where('type', self::TYPE_REFUND);
    }

    /**
     * Scope transactions for a specific seller.
     */
    public function scopeForSeller($query, int $sellerId)
    {
        return $query->where('seller_id', $sellerId);
    }

    /**
     * Scope completed transactions.
     */
    public function scopeCompleted($query)
    {
        return $query->where('status', self::STATUS_COMPLETED);
    }

    /**
     * Scope pending transactions.
     */
    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    /**
     * Scope transactions within a date range.
     */
    public function scopeWithinPeriod($query, ?string $startDate, ?string $endDate)
    {
        if ($startDate) {
            $query->where('created_at', '>=', $startDate);
        }
        if ($endDate) {
            $query->where('created_at', '<=', $endDate);
        }

        return $query;
    }
}
