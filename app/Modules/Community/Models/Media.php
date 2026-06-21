<?php

namespace App\Modules\Community\Models;

use App\Modules\User\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class Media extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'description',
        'file_path',
        'file_name',
        'file_type',
        'mime_type',
        'file_size',
        'width',
        'height',
        'duration',
        'category_id',
        'uploaded_by',
        'alt_text',
        'metadata',
        'is_public',
        'is_featured',
        'disk',
    ];

    protected $casts = [
        'file_size' => 'integer',
        'width' => 'integer',
        'height' => 'integer',
        'is_public' => 'boolean',
        'is_featured' => 'boolean',
        'metadata' => 'array',
    ];

    /**
     * The accessors to append to the model's array form.
     */
    protected $appends = [
        'url',
        'human_file_size',
        'dimensions',
        'extension',
    ];

    /**
     * File type constants
     */
    public const TYPE_IMAGE = 'image';
    public const TYPE_DOCUMENT = 'document';
    public const TYPE_VIDEO = 'video';
    public const TYPE_AUDIO = 'audio';
    public const TYPE_OTHER = 'other';

    /**
     * Mime type mappings
     */
    public const MIME_TYPES = [
        self::TYPE_IMAGE => ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp', 'image/tiff'],
        self::TYPE_DOCUMENT => ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain', 'text/csv', 'application/rtf', 'application/zip', 'application/x-zip-compressed'],
        self::TYPE_VIDEO => ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/x-ms-wmv', 'video/webm'],
        self::TYPE_AUDIO => ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/midi', 'audio/x-midi', 'audio/webm'],
    ];

    protected static function boot(): void
    {
        parent::boot();

        static::creating(function ($media) {
            if (empty($media->slug)) {
                $media->slug = Str::slug($media->title) . '-' . Str::random(6);
            }

            // Auto-detect file type from mime type if not set
            if (empty($media->file_type) && !empty($media->mime_type)) {
                $media->file_type = $media->detectFileType($media->mime_type);
            }
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(MediaCategory::class, 'category_id');
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /**
     * Scope for filtering by file type
     */
    public function scopeOfType($query, string $type)
    {
        return $query->where('file_type', $type);
    }

    /**
     * Scope for filtering by category
     */
    public function scopeInCategory($query, $categoryId)
    {
        return $query->where('category_id', $categoryId);
    }

    /**
     * Scope for public media only
     */
    public function scopePublic($query)
    {
        return $query->where('is_public', true);
    }

    /**
     * Scope for featured media
     */
    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    /**
     * Scope for search
     */
    public function scopeSearch($query, string $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('title', 'like', '%'.$search.'%')
                ->orWhere('description', 'like', '%'.$search.'%')
                ->orWhere('file_name', 'like', '%'.$search.'%')
                ->orWhere('alt_text', 'like', '%'.$search.'%');
        });
    }

    /**
     * Detect file type from mime type
     */
    public function detectFileType(string $mimeType): string
    {
        foreach (self::MIME_TYPES as $type => $mimes) {
            if (in_array($mimeType, $mimes)) {
                return $type;
            }
        }

        return self::TYPE_OTHER;
    }

    /**
     * Get the full URL to the file
     */
    public function getUrlAttribute(): string
    {
        if ($this->disk === 'private') {
            return route('media.download', $this->id);
        }

        // Return full URL using Storage facade
        return Storage::disk('public')->url($this->file_path);
    }

    /**
     * Get human-readable file size
     */
    public function getHumanFileSizeAttribute(): string
    {
        $bytes = $this->file_size;
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        $bytes /= (1 << (10 * $pow));

        return round($bytes, 2) . ' ' . $units[$pow];
    }

    /**
     * Get dimensions string for images/videos
     */
    public function getDimensionsAttribute(): ?string
    {
        if ($this->width && $this->height) {
            return "{$this->width} × {$this->height}";
        }

        return null;
    }

    /**
     * Check if media is an image
     */
    public function isImage(): bool
    {
        return $this->file_type === self::TYPE_IMAGE;
    }

    /**
     * Check if media is a video
     */
    public function isVideo(): bool
    {
        return $this->file_type === self::TYPE_VIDEO;
    }

    /**
     * Check if media is an audio file
     */
    public function isAudio(): bool
    {
        return $this->file_type === self::TYPE_AUDIO;
    }

    /**
     * Check if media is a document
     */
    public function isDocument(): bool
    {
        return $this->file_type === self::TYPE_DOCUMENT;
    }

    /**
     * Get thumbnail URL (for images and videos)
     */
    public function getThumbnailUrl(): ?string
    {
        if ($this->isImage()) {
            return $this->url;
        }

        // For videos, you could return a generated thumbnail
        // For now, return null
        return null;
    }

    /**
     * Get file extension
     */
    public function getExtensionAttribute(): string
    {
        return pathinfo($this->file_name, PATHINFO_EXTENSION);
    }
}
