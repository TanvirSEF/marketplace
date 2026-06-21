<?php

namespace App\Modules\Community\Models;

use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SuccessStory extends Model
{
    use HasFactory;

    protected $fillable = [
        'seller_id',
        'seller_name',
        'seller_avatar',
        'seller_company',
        'location',
        'role',
        'title',
        'story_content',
        'quote',
        'earnings_amount',
        'earnings_period',
        'time_to_success',
        'products_sold',
        'products_count',
        'total_sales',
        'featured_image',
        'status',
        'rejection_reason',
        'approved_by',
        'approved_at',
        'is_featured',
        'sort_order',
    ];

    protected $casts = [
        'earnings_amount' => 'decimal:2',
        'products_sold' => 'integer',
        'products_count' => 'integer',
        'total_sales' => 'integer',
        'approved_at' => 'datetime',
        'is_featured' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function seller(): BelongsTo
    {
        return $this->belongsTo(SellerProfile::class, 'seller_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    public function scopeRejected($query)
    {
        return $query->where('status', 'rejected');
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopePublished($query)
    {
        return $query->whereIn('status', ['approved', 'featured']);
    }

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isApproved(): bool
    {
        return $this->status === 'approved' || $this->status === 'featured';
    }

    public function isRejected(): bool
    {
        return $this->status === 'rejected';
    }

    public function isFeatured(): bool
    {
        return $this->is_featured;
    }
}
