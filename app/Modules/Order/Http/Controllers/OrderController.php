<?php

namespace App\Modules\Order\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Order\Contracts\OrderRepositoryInterface;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        private readonly OrderRepositoryInterface $orderRepository
    ) {}

    /**
     * Display a listing of the user's orders.
     */
    public function index(Request $request): Response
    {
        $orders = $this->orderRepository->getUserOrders(
            userId: $request->user()->id,
            perPage: 15
        );

        return Inertia::render('orders/index', [
            'orders' => $orders,
        ]);
    }

    /**
     * Display the specified order.
     */
    public function show(Request $request, int $id): Response
    {
        $order = $this->orderRepository->find($id);

        if (!$order) {
            abort(404, 'Order not found');
        }

        // Verify order belongs to authenticated user
        if ($order->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized access to order');
        }

        return Inertia::render('orders/show', [
            'order' => $order->load(['items.product', 'items.seller']),
        ]);
    }
}
