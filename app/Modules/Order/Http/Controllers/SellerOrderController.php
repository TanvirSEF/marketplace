<?php

namespace App\Modules\Order\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Vendor\Services\VendorService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SellerOrderController extends Controller
{
    public function __construct(
        private readonly OrderRepositoryInterface $orderRepository,
        private readonly VendorService $vendorService
    ) {}

    /**
     * Display a listing of orders for the seller's products.
     */
    public function index(Request $request): Response|\Illuminate\Http\RedirectResponse
    {
        $profile = $this->vendorService->getSellerProfile($request->user()->id);

        if (!$profile || !$profile->isApproved()) {
            return redirect()->route('seller.dashboard')
                ->with('error', 'You must be an approved seller to view orders. Your seller application is currently ' . ($profile ? $profile->status : 'not submitted') . '.');
        }

        /** @var int $sellerId */
        $sellerId = auth()->id();

        $orders = $this->orderRepository->getSellerOrders(
            sellerId: $sellerId,
            perPage: 15
        );

        return Inertia::render('seller/orders/index', [
            'orders' => $orders,
        ]);
    }

    /**
     * Display the specified order for the seller.
     */
    public function show(Request $request, int $id): Response|\Illuminate\Http\RedirectResponse
    {
        $profile = $this->vendorService->getSellerProfile($request->user()->id);

        if (!$profile || !$profile->isApproved()) {
            return redirect()->route('seller.dashboard')
                ->with('error', 'You must be an approved seller to view orders.');
        }

        $order = $this->orderRepository->find($id);

        if (!$order) {
            abort(404, 'Order not found');
        }

        // Load order items with products to check if seller owns any products in the order
        $order->load(['items.product']);
        
        /** @var int $sellerId */
        $sellerId = auth()->id();
        
        $hasSellerProducts = $order->items->contains(function ($item) use ($sellerId) {
            return $item->product->seller_id === $sellerId;
        });

        if (!$hasSellerProducts) {
            abort(403, 'You do not have access to this order');
        }

        // Filter items to only show seller's products
        $sellerItems = $order->items->filter(function ($item) use ($sellerId) {
            return $item->product->seller_id === $sellerId;
        });

        return Inertia::render('seller/orders/show', [
            'order' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'status' => $order->status,
                'total' => $order->total,
                'currency' => $order->currency,
                'created_at' => $order->created_at,
                'updated_at' => $order->updated_at,
                'items' => $sellerItems->values(),
            ],
        ]);
    }
}
