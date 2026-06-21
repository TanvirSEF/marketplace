<?php

namespace App\Modules\Download\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Download\Contracts\DownloadServiceInterface;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\ProductFile;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;

class DownloadController extends Controller
{
    public function __construct(
        private readonly DownloadServiceInterface $downloadService
    ) {}

    /**
     * Generate a download URL for a purchased product.
     */
    public function generateUrl(Request $request, OrderItem $orderItem)
    {
        try {
            $downloadData = $this->downloadService->generateDownloadUrl(
                $orderItem,
                $request->user()
            );

            return response()->json([
                'success' => true,
                'data' => $downloadData,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Download the product file using a signed URL.
     */
    public function downloadFile(Request $request, OrderItem $orderItem, ProductFile $productFile)
    {
        // Verify the signed URL is valid
        if (!$request->hasValidSignature()) {
            abort(401, 'Invalid or expired download link.');
        }

        // Additional verification that user owns this order
        if (!$this->downloadService->canUserDownload($orderItem, $request->user())) {
            abort(403, 'You do not have permission to download this file.');
        }

        // Verify the product file belongs to the order item's product
        if ($productFile->product_id !== $orderItem->product_id) {
            abort(403, 'Invalid product file for this order.');
        }

        // Check if file exists
        if (!Storage::disk('private')->exists($productFile->storage_path)) {
            abort(404, 'Product file not found.');
        }

        try {
            // Record the download
            $this->downloadService->recordDownload($orderItem);

            // Generate a safe filename
            $filename = sprintf(
                '%s-v%s.zip',
                str($orderItem->product_title)->slug(),
                $productFile->version
            );

            // Stream the file download
            return response()->streamDownload(
                function () use ($productFile) {
                    $stream = Storage::disk('private')->readStream($productFile->storage_path);
                    fpassthru($stream);
                    if (is_resource($stream)) {
                        fclose($stream);
                    }
                },
                $filename,
                [
                    'Content-Type' => 'application/zip',
                    'Content-Disposition' => 'attachment; filename="' . $filename . '"',
                ]
            );
        } catch (\Exception $e) {
            abort(500, 'Error downloading file: ' . $e->getMessage());
        }
    }

    /**
     * Get download statistics for an order item.
     */
    public function getStats(Request $request, OrderItem $orderItem)
    {
        try {
            // Verify user owns the order
            if (!$this->downloadService->canUserDownload($orderItem, $request->user())) {
                return response()->json([
                    'success' => false,
                    'message' => 'You do not have permission to access this order item.',
                ], 403);
            }

            $stats = $this->downloadService->getDownloadStats($orderItem);

            return response()->json([
                'success' => true,
                'data' => $stats,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
