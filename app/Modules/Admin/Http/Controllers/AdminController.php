<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Contracts\AdminAnalyticsServiceInterface;
use App\Modules\Order\Models\Order;
use App\Modules\Product\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function __construct(
        private readonly AdminAnalyticsServiceInterface $analyticsService
    ) {}

    /**
     * Show the admin dashboard.
     */
    public function dashboard(Request $request): Response
    {
        $metrics = $this->analyticsService->getOverviewMetrics();
        $salesMetrics = $this->analyticsService->getSalesMetrics();
        $topProducts = $this->analyticsService->getTopProducts(5);
        $topSellers = $this->analyticsService->getTopSellers(5);

        return Inertia::render('admin/dashboard', [
            'metrics' => $metrics,
            'salesMetrics' => $salesMetrics,
            'topProducts' => $topProducts,
            'topSellers' => $topSellers,
        ]);
    }

    /**
     * Show the admin sales analytics page.
     */
    public function sales(Request $request): Response
    {
        $startDate = $request->get('start_date', now()->subDays(30)->format('Y-m-d'));
        $endDate = $request->get('end_date', now()->format('Y-m-d'));

        $salesMetrics = $this->analyticsService->getSalesMetrics($startDate, $endDate);
        $revenueMetrics = $this->analyticsService->getRevenueMetrics($startDate, $endDate);
        $topProducts = $this->analyticsService->getTopProducts(20);
        $topSellers = $this->analyticsService->getTopSellers(20);
        $salesByCategory = $this->analyticsService->getSalesByCategory($startDate, $endDate);
        $categories = Category::select('id', 'name')->orderBy('name')->get()->toArray();

        return Inertia::render('admin/sales', [
            'salesMetrics' => $salesMetrics,
            'revenueMetrics' => $revenueMetrics,
            'topProducts' => $topProducts,
            'topSellers' => $topSellers,
            'salesByCategory' => $salesByCategory,
            'categories' => $categories,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
        ]);
    }

    /**
     * Show the admin sales orders list.
     */
    public function salesOrders(Request $request): Response
    {
        $search = $request->get('search');
        $status = $request->get('status');
        $startDate = $request->get('start_date');
        $endDate = $request->get('end_date');

        $query = Order::with(['user', 'items' => fn ($q) => $q->select('id', 'order_id', 'product_title', 'quantity', 'subtotal', 'seller_name')]);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhere('billing_name', 'like', "%{$search}%")
                    ->orWhere('billing_email', 'like', "%{$search}%");
            });
        }

        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($startDate) {
            $query->where('created_at', '>=', $startDate . ' 00:00:00');
        }

        if ($endDate) {
            $query->where('created_at', '<=', $endDate . ' 23:59:59');
        }

        $orders = $query->orderByDesc('created_at')
            ->paginate(15)
            ->through(fn ($order) => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'status' => $order->status,
                'total' => round((float) $order->total, 2),
                'subtotal' => round((float) $order->subtotal, 2),
                'tax' => round((float) $order->tax, 2),
                'currency' => $order->currency,
                'payment_method' => $order->payment_method,
                'paid_at' => $order->paid_at?->toISOString(),
                'created_at' => $order->created_at->toISOString(),
                'user' => $order->user ? ['id' => $order->user->id, 'name' => $order->user->name, 'email' => $order->user->email] : null,
                'billing_name' => $order->billing_name,
                'items_count' => $order->items->count(),
                'items_total_qty' => $order->items->sum('quantity'),
                'first_item_title' => $order->items->first()?->product_title,
                'sellers' => $order->items->pluck('seller_name')->unique()->values()->toArray(),
            ]);

        return Inertia::render('admin/sales/index', [
            'orders' => $orders,
            'filters' => [
                'search' => $search,
                'status' => $status ?? 'all',
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
        ]);
    }

    /**
     * Get metrics data for API.
     */
    public function metrics(Request $request): \Illuminate\Http\JsonResponse
    {
        $type = $request->get('type', 'overview');
        $startDate = $request->get('start_date');
        $endDate = $request->get('end_date');

        try {
            $data = match ($type) {
                'overview' => $this->analyticsService->getOverviewMetrics(),
                'sales' => $this->analyticsService->getSalesMetrics($startDate, $endDate),
                'revenue' => $this->analyticsService->getRevenueMetrics($startDate, $endDate),
                'top_products' => $this->analyticsService->getTopProducts($request->get('limit', 10)),
                'top_sellers' => $this->analyticsService->getTopSellers($request->get('limit', 10)),
                'sales_by_category' => $this->analyticsService->getSalesByCategory($startDate, $endDate),
                default => $this->analyticsService->getOverviewMetrics(),
            };

            return response()->json([
                'success' => true,
                'data' => $data,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
