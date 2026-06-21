<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\Community\Models\Media;
use App\Modules\Community\Models\MediaCategory;
use App\Modules\Core\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class MediaManagementController extends Controller
{
    public function __construct(
        private readonly AuditLogService $auditLogService,
        private readonly FileUploadService $fileUploadService
    ) {}

    /**
     * List all media files.
     */
    public function index(Request $request): Response
    {
        $query = Media::with(['category', 'uploader']);

        // Apply search filter
        if ($request->has('search') && $request->search) {
            $query->search($request->search);
        }

        // Apply file type filter
        if ($request->has('type') && $request->type && $request->type !== 'all') {
            $query->where('file_type', $request->type);
        }

        // Apply category filter
        if ($request->has('category') && $request->category && $request->category !== 'all') {
            $query->where('category_id', $request->category);
        }

        // Apply visibility filter
        if ($request->has('visibility') && $request->visibility && $request->visibility !== 'all') {
            $query->where('is_public', $request->visibility === 'public');
        }

        $media = $query->orderByDesc('created_at')->paginate(24);
        $categories = MediaCategory::active()->ordered()->get();

        // Get statistics
        $stats = [
            'total' => Media::count(),
            'images' => Media::ofType(Media::TYPE_IMAGE)->count(),
            'documents' => Media::ofType(Media::TYPE_DOCUMENT)->count(),
            'videos' => Media::ofType(Media::TYPE_VIDEO)->count(),
            'audio' => Media::ofType(Media::TYPE_AUDIO)->count(),
            'total_size' => Media::sum('file_size'),
        ];

        return Inertia::render('admin/media/index', [
            'media' => $media,
            'categories' => $categories,
            'stats' => $stats,
            'filters' => [
                'search' => $request->search ?? '',
                'type' => $request->type ?? 'all',
                'category' => $request->category ?? 'all',
                'visibility' => $request->visibility ?? 'all',
            ],
        ]);
    }

    /**
     * Show form to upload new media.
     */
    public function create(): Response
    {
        $categories = MediaCategory::active()->ordered()->get();

        return Inertia::render('admin/media/create', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store new media files.
     */
    public function store(Request $request): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'files' => ['required', 'array', 'min:1'],
            'files.*' => ['required', 'file', 'max:102400'], // 100MB max
            'title' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'category_id' => ['nullable', 'integer', 'exists:media_categories,id'],
            'alt_text' => ['nullable', 'string', 'max:255'],
            'is_public' => ['nullable'],
            'metadata' => ['nullable', 'array'],
        ]);

        try {
            // Convert is_public string to boolean
            $isPublic = true;
            if ($request->has('is_public')) {
                $isPublicValue = $request->input('is_public');
                $isPublic = $isPublicValue === 'true' || $isPublicValue === true || $isPublicValue === 1 || $isPublicValue === '1';
            }
            $validated['is_public'] = $isPublic;

            $uploadedCount = 0;
            $errors = [];
            $files = $request->file('files');

            foreach ($files as $index => $file) {
                if (!$file instanceof UploadedFile) {
                    $errors[] = "File at index {$index} is not a valid upload.";
                    continue;
                }

                if (!$file->isValid()) {
                    $errors[] = "File '{$file->getClientOriginalName()}' is not valid.";
                    continue;
                }

                $mediaData = $this->processUploadedFile($file, $validated, $request->user()->id);
                $media = Media::create($mediaData);
                $uploadedCount++;

                $this->auditLogService->log(
                    $request->user()->id,
                    'media_uploaded',
                    "Uploaded media: {$media->title}",
                    $media,
                    null,
                    $request
                );
            }

            $message = $uploadedCount === 1
                ? 'Media file uploaded successfully.'
                : "{$uploadedCount} media files uploaded successfully.";

            return redirect()->route('admin.media.index')->with('success', $message);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Process an uploaded file and return data for Media model.
     */
    private function processUploadedFile(UploadedFile $file, array $validated, int $userId): array
    {
        $originalName = $file->getClientOriginalName();
        $mimeType = $file->getMimeType();
        $fileSize = $file->getSize();

        // Determine storage disk based on visibility
        $disk = ($validated['is_public'] ?? true) ? 'public' : 'private';

        // Upload the file
        $directory = 'media/' . date('Y/m');
        $filePath = $this->uploadFile($file, $directory, $disk);

        // Detect file type
        $fileType = $this->detectFileType($mimeType);

        // Get dimensions for images/videos
        $width = null;
        $height = null;
        $duration = null;

        if ($fileType === Media::TYPE_IMAGE && str_starts_with($mimeType, 'image/')) {
            $imageData = @getimagesize($file->getPathname());
            if ($imageData !== false) {
                $width = $imageData[0];
                $height = $imageData[1];
            }
        }

        // Generate title from filename or use provided title
        $title = $validated['title'] ?? pathinfo($originalName, PATHINFO_FILENAME);

        // Handle category_id - convert to int or null
        $categoryId = null;
        if (!empty($validated['category_id'])) {
            $categoryId = (int) $validated['category_id'];
        }

        return [
            'title' => $title,
            'slug' => Str::slug($title) . '-' . Str::random(6),
            'description' => $validated['description'] ?? null,
            'file_path' => $filePath,
            'file_name' => $originalName,
            'file_type' => $fileType,
            'mime_type' => $mimeType,
            'file_size' => $fileSize,
            'width' => $width,
            'height' => $height,
            'duration' => $duration,
            'category_id' => $categoryId,
            'uploaded_by' => $userId,
            'alt_text' => $validated['alt_text'] ?? null,
            'metadata' => $validated['metadata'] ?? null,
            'is_public' => $validated['is_public'] ?? true,
            'disk' => $disk,
        ];
    }

    /**
     * Upload a file and return the path.
     */
    private function uploadFile(UploadedFile $file, string $directory, string $disk): string
    {
        $filename = $this->generateFilename($file);
        return $file->storeAs($directory, $filename, $disk);
    }

    /**
     * Generate a unique filename.
     */
    private function generateFilename(UploadedFile $file): string
    {
        $extension = $file->getClientOriginalExtension();
        $filename = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME));
        $unique = Str::random(8);

        return "{$filename}-{$unique}.{$extension}";
    }

    /**
     * Detect file type from mime type.
     */
    private function detectFileType(string $mimeType): string
    {
        foreach (Media::MIME_TYPES as $type => $mimes) {
            if (in_array($mimeType, $mimes)) {
                return $type;
            }
        }

        return Media::TYPE_OTHER;
    }

    /**
     * Show form to edit media.
     */
    public function edit(Media $media): Response
    {
        $media->load(['category', 'uploader']);
        $categories = MediaCategory::active()->ordered()->get();

        return Inertia::render('admin/media/edit', [
            'media' => $media,
            'categories' => $categories,
        ]);
    }

    /**
     * Update media metadata.
     */
    public function update(Request $request, Media $media): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'category_id' => ['nullable', 'exists:media_categories,id'],
            'alt_text' => ['nullable', 'string', 'max:255'],
            'is_public' => ['boolean'],
            'is_featured' => ['boolean'],
            'metadata' => ['nullable', 'array'],
        ]);

        try {
            // Update slug if title changed
            if ($media->title !== $validated['title']) {
                $validated['slug'] = Str::slug($validated['title']) . '-' . Str::random(6);
            }

            $media->update($validated);

            $this->auditLogService->log(
                $request->user()->id,
                'media_updated',
                "Updated media: {$media->title}",
                $media,
                null,
                $request
            );

            return redirect()->route('admin.media.index')->with('success', 'Media updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Delete media.
     */
    public function destroy(Request $request, Media $media): \Illuminate\Http\RedirectResponse
    {
        try {
            $title = $media->title;

            // Delete the file from storage
            $this->deleteFile($media->file_path, $media->disk);

            $media->delete();

            $this->auditLogService->log(
                $request->user()->id,
                'media_deleted',
                "Deleted media: {$title}",
                null,
                null,
                $request
            );

            return redirect()->back()->with('success', 'Media deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Delete a file from storage.
     */
    private function deleteFile(string $path, string $disk): bool
    {
        if (\Illuminate\Support\Facades\Storage::disk($disk)->exists($path)) {
            return \Illuminate\Support\Facades\Storage::disk($disk)->delete($path);
        }

        return false;
    }

    /**
     * Bulk delete media files.
     */
    public function bulkDelete(Request $request): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'integer', 'exists:media,id'],
        ]);

        try {
            $media = Media::whereIn('id', $validated['ids'])->get();
            $count = 0;

            foreach ($media as $item) {
                $this->deleteFile($item->file_path, $item->disk);
                $item->delete();
                $count++;
            }

            $this->auditLogService->log(
                $request->user()->id,
                'media_bulk_deleted',
                "Deleted {$count} media files",
                null,
                ['ids' => $validated['ids']],
                $request
            );

            return redirect()->back()->with('success', "{$count} media files deleted successfully.");
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Toggle featured status.
     */
    public function toggleFeatured(Request $request, Media $media): \Illuminate\Http\RedirectResponse
    {
        try {
            $media->update(['is_featured' => !$media->is_featured]);

            $this->auditLogService->log(
                $request->user()->id,
                'media_featured_toggled',
                "Toggled featured status for: {$media->title}",
                $media,
                ['is_featured' => $media->is_featured],
                $request
            );

            $message = $media->is_featured ? 'Media marked as featured.' : 'Media removed from featured.';

            return redirect()->back()->with('success', $message);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Toggle visibility (public/private).
     */
    public function toggleVisibility(Request $request, Media $media): \Illuminate\Http\RedirectResponse
    {
        try {
            $media->update(['is_public' => !$media->is_public]);

            $this->auditLogService->log(
                $request->user()->id,
                'media_visibility_toggled',
                "Toggled visibility for: {$media->title}",
                $media,
                ['is_public' => $media->is_public],
                $request
            );

            $message = $media->is_public ? 'Media is now public.' : 'Media is now private.';

            return redirect()->back()->with('success', $message);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * List media categories.
     */
    public function categories(Request $request): Response
    {
        $categories = MediaCategory::withCount('media')
            ->ordered()
            ->paginate(20);

        return Inertia::render('admin/media/categories', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a new media category.
     */
    public function storeCategory(Request $request): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:media_categories,slug'],
            'description' => ['nullable', 'string', 'max:1000'],
            'color' => ['nullable', 'string', 'max:7'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        try {
            if (empty($validated['slug'])) {
                $validated['slug'] = Str::slug($validated['name']);
            }

            MediaCategory::create($validated);

            return redirect()->back()->with('success', 'Category created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Update a media category.
     */
    public function updateCategory(Request $request, MediaCategory $category): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:media_categories,slug,'.$category->id],
            'description' => ['nullable', 'string', 'max:1000'],
            'color' => ['nullable', 'string', 'max:7'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        try {
            $category->update($validated);

            return redirect()->back()->with('success', 'Category updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Delete a media category.
     */
    public function destroyCategory(Request $request, MediaCategory $category): \Illuminate\Http\RedirectResponse
    {
        try {
            if ($category->media()->count() > 0) {
                return redirect()->back()->with('error', 'Cannot delete category with existing media files. Please reassign or delete the media first.');
            }

            $category->delete();

            return redirect()->back()->with('success', 'Category deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}
