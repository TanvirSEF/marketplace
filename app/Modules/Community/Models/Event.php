<?php

namespace App\Modules\Community\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'description',
        'content',
        'category_id',
        'event_type',
        'location_type',
        'location',
        'virtual_link',
        'recording_url',
        'starts_at',
        'ends_at',
        'timezone',
        'registration_link',
        'max_attendees',
        'registered_count',
        'featured_image',
        'status',
        'is_featured',
        'is_recurring',
        'recurrence_pattern',
        'parent_event_id',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'max_attendees' => 'integer',
        'registered_count' => 'integer',
        'is_featured' => 'boolean',
        'is_recurring' => 'boolean',
    ];

    protected static function boot(): void
    {
        parent::boot();

        static::creating(function ($event) {
            if (empty($event->slug)) {
                $event->slug = Str::slug($event->title);
            }
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(EventCategory::class, 'category_id');
    }

    public function parentEvent(): BelongsTo
    {
        return $this->belongsTo(Event::class, 'parent_event_id');
    }

    public function childEvents(): HasMany
    {
        return $this->hasMany(Event::class, 'parent_event_id');
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }

    public function scopeDraft($query)
    {
        return $query->where('status', 'draft');
    }

    public function scopeUpcoming($query)
    {
        return $query->where('starts_at', '>', now())->orderBy('starts_at');
    }

    public function scopePast($query)
    {
        return $query->where('ends_at', '<', now())->orderByDesc('starts_at');
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function isUpcoming(): bool
    {
        return $this->starts_at > now();
    }

    public function isOngoing(): bool
    {
        return $this->starts_at <= now() && $this->ends_at >= now();
    }

    public function isPast(): bool
    {
        return $this->ends_at < now();
    }

    public function isPublished(): bool
    {
        return $this->status === 'published';
    }

    public function getDurationAttribute(): string
    {
        $diff = $this->starts_at->diff($this->ends_at);

        if ($diff->d > 0) {
            return $diff->d.' day'.($diff->d > 1 ? 's' : '');
        }

        if ($diff->h > 0) {
            return $diff->h.' hour'.($diff->h > 1 ? 's' : '');
        }

        return $diff->i.' min';
    }
}
