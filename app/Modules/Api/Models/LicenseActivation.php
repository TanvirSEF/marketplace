<?php

namespace App\Modules\Api\Models;

use App\Modules\Order\Models\OrderItem;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * License Activation Model
 * 
 * Tracks each activation of a license key, including domain binding
 * and activation status. Supports both single-use and multi-use licenses.
 * 
 * @property int $id
 * @property int $order_item_id
 * @property string $license_key
 * @property string|null $domain
 * @property string $ip_address
 * @property string|null $user_agent
 * @property string $status
 * @property \Carbon\Carbon|null $deactivated_at
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 */
class LicenseActivation extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'order_item_id',
        'license_key',
        'domain',
        'ip_address',
        'user_agent',
        'status',
        'deactivated_at',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'deactivated_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the order item that owns this activation.
     */
    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

    /**
     * Check if this activation is currently active.
     */
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Deactivate this activation.
     */
    public function deactivate(): void
    {
        $this->update([
            'status' => 'deactivated',
            'deactivated_at' => now(),
        ]);
    }

    /**
     * Scope to only include active activations.
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope to only include activations for a specific domain.
     */
    public function scopeForDomain($query, string $domain)
    {
        return $query->where('domain', $domain);
    }

    /**
     * Scope to only include activations for a specific license key.
     */
    public function scopeForLicenseKey($query, string $licenseKey)
    {
        return $query->where('license_key', $licenseKey);
    }
}
