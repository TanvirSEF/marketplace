<?php

namespace App\Modules\Order\Models;

use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'order_id',
        'product_id',
        'product_title',
        'product_slug',
        'product_description',
        'product_image_url',
        'product_version',
        'price',
        'quantity',
        'subtotal',
        'currency',
        'seller_id',
        'seller_name',
        'license_key',
        'license_activated_at',
        'is_downloadable',
        'download_count',
        'download_limit',
        'download_expires_at',
        'purchase_code',
        'license_type',
        'support_until',
        'refunded_at',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'price' => 'decimal:2',
        'subtotal' => 'decimal:2',
        'is_downloadable' => 'boolean',
        'license_activated_at' => 'datetime',
        'download_expires_at' => 'datetime',
        'support_until' => 'datetime',
        'refunded_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the order that owns the item.
     */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Get the product associated with the order item.
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Get the seller (user) who sold this item.
     */
    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    /**
     * Check if the item is downloadable.
     */
    public function isDownloadable(): bool
    {
        return $this->is_downloadable;
    }

    /**
     * Check if download is available (not expired and within limit).
     */
    public function canDownload(): bool
    {
        if (!$this->is_downloadable) {
            return false;
        }

        // Check if download has expired
        if ($this->download_expires_at && now()->isAfter($this->download_expires_at)) {
            return false;
        }

        // Check if download limit is reached
        if ($this->download_limit && $this->download_count >= $this->download_limit) {
            return false;
        }

        return true;
    }

    /**
     * Increment the download count.
     */
    public function incrementDownloadCount(): void
    {
        $this->increment('download_count');
    }

    /**
     * Check if the license is activated.
     */
    public function isLicenseActivated(): bool
    {
        return !is_null($this->license_activated_at);
    }

    /**
     * Activate the license.
     */
    public function activateLicense(): void
    {
        if (!$this->isLicenseActivated()) {
            $this->update(['license_activated_at' => now()]);
        }
    }

    /**
     * Generate a unique license key.
     */
    public static function generateLicenseKey(): string
    {
        return strtoupper(sprintf(
            '%s-%s-%s-%s',
            bin2hex(random_bytes(4)),
            bin2hex(random_bytes(4)),
            bin2hex(random_bytes(4)),
            bin2hex(random_bytes(4))
        ));
    }

    /**
     * Generate a unique purchase code.
     * Format: XXXX-XXXX-XXXX-XXXX (16 characters with dashes)
     */
    public static function generatePurchaseCode(): string
    {
        return strtoupper(sprintf(
            '%s-%s-%s-%s',
            bin2hex(random_bytes(2)),
            bin2hex(random_bytes(2)),
            bin2hex(random_bytes(2)),
            bin2hex(random_bytes(2))
        ));
    }

    /**
     * Check if support is still active.
     */
    public function isSupportActive(): bool
    {
        if (!$this->support_until) {
            return true; // No expiration means lifetime support
        }
        return now()->isBefore($this->support_until);
    }

    /**
     * Check if this item has been refunded.
     */
    public function isRefunded(): bool
    {
        return !is_null($this->refunded_at);
    }

    /**
     * Create a new factory instance for the model.
     *
     * @return \Database\Factories\OrderItemFactory
     */
    protected static function newFactory()
    {
        return \Database\Factories\OrderItemFactory::new();
    }
}
