<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Http\Requests\ApproveProductRequest;
use App\Modules\Admin\Http\Requests\RejectProductRequest;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\Product\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductApprovalController extends Controller
{
    public function __construct(
        private readonly ProductRepositoryInterface $productRepository,
        private readonly AuditLogService $auditLogService
    ) {}

    /**
     * List all published and suspended products (active products for management).
     */
    public function index(Request $request): Response
    {
        $query = Product::with(['seller', 'category']);

        // Apply status filter - only allow published and disabled statuses
        $allowedStatuses = ['published', 'disabled'];
        if ($request->has('status') && in_array($request->status, $allowedStatuses)) {
            $query->where('status', $request->status);
        } else {
            // Default: show both published and disabled products
            $query->whereIn('status', $allowedStatuses);
        }

        // Apply search filter
        if ($request->has('search') && $request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', '%' . $request->search . '%')
                    ->orWhere('short_description', 'like', '%' . $request->search . '%');
            });
        }

        $products = $query->orderByDesc('created_at')->paginate(20);

        return Inertia::render('admin/products/index', [
            'products' => $products,
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? '',
            ],
        ]);
    }

    /**
     * List pending approval products.
     */
    public function pending(Request $request): Response
    {
        $pendingProducts = Product::with(['seller', 'category'])
            ->where('status', 'pending_approval')
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('admin/products/pending', [
            'products' => $pendingProducts,
        ]);
    }

    /**
     * Approve a product.
     */
    public function approve(ApproveProductRequest $request, Product $product): \Illuminate\Http\RedirectResponse
    {
        try {
            if (!$product->isPendingApproval()) {
                return redirect()->back()->with('error', 'Product is not in pending approval status.');
            }

            $isFeatured = $request->has('is_featured') ? $request->validated('is_featured') : false;

            $updateData = [
                'status' => 'published',
                'approved_at' => now(),
                'approved_by' => $request->user()->id,
                'rejection_reason' => null,
                'rejected_at' => null,
                'rejected_by' => null,
            ];

            if ($request->has('is_featured')) {
                $updateData['is_featured'] = $isFeatured;
            }

            $this->productRepository->update($product, $updateData);

            // Log the approval
            $this->auditLogService->logProductApproval(
                $request->user()->id,
                $product,
                $isFeatured,
                $request
            );

            return redirect()->back()->with('success', 'Product approved successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Reject a product.
     */
    public function reject(RejectProductRequest $request, Product $product): \Illuminate\Http\RedirectResponse
    {
        try {
            if (!$product->isPendingApproval()) {
                return redirect()->back()->with('error', 'Product is not in pending approval status.');
            }

            $this->productRepository->update($product, [
                'status' => 'rejected',
                'rejection_reason' => $request->validated('reason'),
                'rejected_at' => now(),
                'rejected_by' => $request->user()->id,
            ]);

            // Log the rejection
            $this->auditLogService->logProductRejection(
                $request->user()->id,
                $product,
                $request->validated('reason'),
                $request
            );

            return redirect()->back()->with('success', 'Product rejected successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Suspend a published product.
     */
    public function suspend(Request $request, Product $product): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:1000'],
        ]);

        try {
            if (!$product->isPublished()) {
                return redirect()->back()->with('error', 'Only published products can be suspended.');
            }

            $this->productRepository->update($product, [
                'status' => 'disabled',
                'suspension_reason' => $validated['reason'],
                'suspended_at' => now(),
                'suspended_by' => $request->user()->id,
            ]);

            // Log the suspension
            $this->auditLogService->logProductSuspension(
                $request->user()->id,
                $product,
                $validated['reason'],
                $request
            );

            return redirect()->back()->with('success', 'Product has been suspended.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Reactivate a suspended product.
     */
    public function reactivate(Request $request, Product $product): \Illuminate\Http\RedirectResponse
    {
        try {
            if ($product->status !== 'disabled') {
                return redirect()->back()->with('error', 'Only suspended products can be reactivated.');
            }

            $this->productRepository->update($product, [
                'status' => 'published',
                'suspension_reason' => null,
                'suspended_at' => null,
                'suspended_by' => null,
            ]);

            // Log the reactivation
            $this->auditLogService->logProductReactivation(
                $request->user()->id,
                $product,
                $request
            );

            return redirect()->back()->with('success', 'Product has been reactivated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Permanently delete a product.
     */
    public function destroy(Request $request, Product $product): \Illuminate\Http\RedirectResponse
    {
        try {
            // Only allow deletion of suspended (disabled) products
            if ($product->status !== 'disabled') {
                return redirect()->back()->with('error', 'Only suspended products can be deleted.');
            }

            // Log the deletion before removing the product
            $this->auditLogService->logProductDeletion(
                $request->user()->id,
                $product,
                $request
            );

            $this->productRepository->delete($product);

            return redirect()->back()->with('success', 'Product has been permanently deleted.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}
