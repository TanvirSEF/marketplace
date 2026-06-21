<?php

namespace App\Modules\Core\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Contracts\Filesystem\Filesystem;

class FileUploadService
{
    /**
     * Upload a file to storage.
     */
    public function upload(UploadedFile $file, string $directory = 'uploads', string $disk = 'public'): string
    {
        $filename = $this->generateFilename($file);
        $path = $file->storeAs($directory, $filename, $disk);

        /** @var \Illuminate\Filesystem\FilesystemAdapter $storage */
        $storage = Storage::disk($disk);
        return $storage->url($path);
    }

    /**
     * Upload multiple files to storage.
     */
    public function uploadMultiple(array $files, string $directory = 'uploads', string $disk = 'public'): array
    {
        $urls = [];

        foreach ($files as $file) {
            if ($file instanceof UploadedFile) {
                $urls[] = $this->upload($file, $directory, $disk);
            }
        }

        return $urls;
    }

    /**
     * Upload product main image.
     */
    public function uploadProductImage(UploadedFile $file, int $productId): string
    {
        return $this->upload($file, "products/{$productId}/images");
    }

    /**
     * Upload product gallery images.
     */
    public function uploadProductGallery(array $files, int $productId): array
    {
        return $this->uploadMultiple($files, "products/{$productId}/gallery");
    }

    /**
     * Upload product file (ZIP).
     */
    public function uploadProductFile(UploadedFile $file, int $productId): string
    {
        // Store product files privately
        $filename = $this->generateFilename($file);
        $path = $file->storeAs("products/{$productId}/files", $filename, 'private');

        return $path; // Return path, not URL (private files)
    }

    /**
     * Delete a file from storage.
     */
    public function delete(string $path, string $disk = 'public'): bool
    {
        if (Storage::disk($disk)->exists($path)) {
            return Storage::disk($disk)->delete($path);
        }

        return false;
    }

    /**
     * Delete multiple files from storage.
     */
    public function deleteMultiple(array $paths, string $disk = 'public'): bool
    {
        $existingPaths = array_filter($paths, function ($path) use ($disk) {
            return Storage::disk($disk)->exists($path);
        });

        if (empty($existingPaths)) {
            return false;
        }

        return Storage::disk($disk)->delete($existingPaths);
    }

    /**
     * Delete all product files.
     */
    public function deleteProductFiles(int $productId): bool
    {
        $publicDeleted = Storage::disk('public')->deleteDirectory("products/{$productId}");
        $privateDeleted = Storage::disk('private')->deleteDirectory("products/{$productId}");

        return $publicDeleted || $privateDeleted;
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
     * Get file size in human readable format.
     */
    public function getHumanFileSize(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        $bytes /= (1 << (10 * $pow));

        return round($bytes, 2) . ' ' . $units[$pow];
    }

    /**
     * Validate file type.
     */
    public function isValidImageType(UploadedFile $file): bool
    {
        $allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        return in_array($file->getMimeType(), $allowedMimes);
    }

    /**
     * Validate product file type.
     */
    public function isValidProductFileType(UploadedFile $file): bool
    {
        $allowedMimes = ['application/zip', 'application/x-zip-compressed'];
        return in_array($file->getMimeType(), $allowedMimes);
    }

    /**
     * Get temporary download URL for private file.
     * 
     * @psalm-suppress UndefinedMethod
     */
    public function getTemporaryUrl(string $path, int $expirationMinutes = 60): string
    {
        /** @var \Illuminate\Filesystem\FilesystemAdapter $storage */
        $storage = Storage::disk('private');
        return $storage->temporaryUrl(
            $path,
            now()->addMinutes($expirationMinutes)
        );
    }
}
