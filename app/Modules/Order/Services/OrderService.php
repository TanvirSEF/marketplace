<?php

namespace App\Modules\Order\Services;

use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class OrderService
{
    public function __construct(
        private readonly OrderRepositoryInterface $orderRepository,
        private readonly ProductRepositoryInterface $productRepository,
        private readonly SellerPaymentRepositoryInterface $sellerPaymentRepository
    ) {}

    /**
     * Get an order by ID.
     */
    public function getOrder(int $id): ?Order
    {
        return $this->orderRepository->find($id);
    }

    /**
     * Get an order by order number.
     */
    public function getOrderByNumber(string $orderNumber): ?Order
    {
        return $this->orderRepository->findByOrderNumber($orderNumber);
    }

    /**
     * Get orders for a specific user.
     */
    public function getUserOrders(int $userId, int $perPage = 15): LengthAwarePaginator
    {
        return $this->orderRepository->getUserOrders($userId, $perPage);
    }

    /**
     * Create a new order from cart data.
     *
     * @param  array  $cartItems  Array of cart items with product and quantity
     * @param  array  $billingData  Billing information
     * @param  array  $metadata  Additional order metadata
     *
     * @throws \Exception
     */
    public function createOrder(
        int $userId,
        array $cartItems,
        array $billingData,
        array $metadata = []
    ): Order {
        return DB::transaction(function () use ($userId, $cartItems, $billingData, $metadata) {
            // Calculate order totals
            $subtotal = 0;
            foreach ($cartItems as $item) {
                $subtotal += $item['price'] * $item['quantity'];
            }

            // Calculate tax (10% placeholder - will be replaced with real tax service)
            $tax = $subtotal * 0.1;
            $total = $subtotal + $tax;

            // Generate unique order number
            $orderNumber = Order::generateOrderNumber();

            // Create the order
            $order = $this->orderRepository->create([
                'order_number' => $orderNumber,
                'user_id' => $userId,
                'subtotal' => $subtotal,
                'tax' => $tax,
                'total' => $total,
                'currency' => 'USD', // Default currency
                'status' => 'pending',
                'billing_name' => $billingData['name'],
                'billing_email' => $billingData['email'],
                'billing_address' => $billingData['address'],
                'billing_city' => $billingData['city'],
                'billing_state' => $billingData['state'],
                'billing_postal_code' => $billingData['postal_code'],
                'billing_country' => $billingData['country'],
                'metadata' => $metadata,
            ]);

            // Create order items
            foreach ($cartItems as $cartItem) {
                $product = $this->productRepository->find($cartItem['product_id']);

                if (! $product) {
                    throw new \Exception("Product not found: {$cartItem['product_id']}");
                }

                // Generate license key
                $licenseKey = OrderItem::generateLicenseKey();

                // Generate purchase code for verification API
                $purchaseCode = OrderItem::generatePurchaseCode();

                // Determine license type (default to regular)
                $licenseType = $cartItem['license_type'] ?? 'regular';

                // Calculate support expiration (default: 6 months from purchase)
                $supportUntil = now()->addMonths(6);

                // Calculate commission
                $itemSubtotal = $cartItem['price'] * $cartItem['quantity'];
                $commissionPercentage = config('marketplace.commission.percentage', 30);
                $platformFee = $itemSubtotal * ($commissionPercentage / 100);
                $sellerEarnings = $itemSubtotal - $platformFee;

                // Create order item
                $order->items()->create([
                    'product_id' => $product->id,
                    'product_title' => $product->title,
                    'product_slug' => $product->slug,
                    'product_description' => $product->short_description,
                    'product_image_url' => $product->main_image_url,
                    'product_version' => $product->version,
                    'price' => $cartItem['price'],
                    'quantity' => $cartItem['quantity'],
                    'subtotal' => $itemSubtotal,
                    'platform_fee' => $platformFee,
                    'seller_earnings' => $sellerEarnings,
                    'commission_percentage' => $commissionPercentage,
                    'currency' => 'USD',
                    'seller_id' => $product->seller_id,
                    'seller_name' => $product->seller->name,
                    'license_key' => $licenseKey,
                    'purchase_code' => $purchaseCode,
                    'license_type' => $licenseType,
                    'support_until' => $supportUntil,
                    'is_downloadable' => true,
                    'download_count' => 0,
                    'download_limit' => null, // Unlimited downloads
                    'download_expires_at' => null, // No expiration
                ]);
            }

            return $order;
        });
    }

    /**
     * Update order status.
     */
    public function updateOrderStatus(Order $order, string $status): bool
    {
        return $this->orderRepository->updateStatus($order, $status);
    }

    /**
     * Mark order as paid and process it.
     */
    public function processPayment(Order $order, array $paymentData): bool
    {
        $success = $this->orderRepository->markAsPaid($order, $paymentData);

        if ($success) {
            $clearingDays = config('marketplace.payout.clearing_days', 14);

            foreach ($order->items as $item) {
                $this->productRepository->incrementSales(
                    $item->product,
                    $item->quantity
                );
            }

            foreach ($order->items as $item) {
                $item->activateLicense();
            }

            foreach ($order->items as $item) {
                if ($item->seller_id && $item->seller_earnings > 0) {
                    $this->sellerPaymentRepository->createTransaction([
                        'seller_id' => $item->seller_id,
                        'type' => 'sale',
                        'amount' => $item->seller_earnings,
                        'currency' => $item->currency,
                        'status' => 'completed',
                        'description' => "Sale: {$item->product_title} ({$order->order_number})",
                        'reference_type' => OrderItem::class,
                        'reference_id' => $item->id,
                        'order_item_id' => $item->id,
                        'processed_at' => now(),
                        'clears_at' => now()->addDays($clearingDays),
                        'metadata' => [
                            'order_id' => $order->id,
                            'order_number' => $order->order_number,
                            'product_id' => $item->product_id,
                            'platform_fee' => $item->platform_fee,
                            'commission_percentage' => $item->commission_percentage,
                        ],
                    ]);
                }
            }
        }

        return $success;
    }

    /**
     * Complete an order.
     */
    public function completeOrder(Order $order): bool
    {
        return $this->orderRepository->updateStatus($order, 'completed');
    }

    /**
     * Cancel an order.
     */
    public function cancelOrder(Order $order): bool
    {
        if (! $order->isPending()) {
            throw new \Exception('Only pending orders can be cancelled');
        }

        return $this->orderRepository->updateStatus($order, 'cancelled');
    }

    /**
     * Refund an order.
     */
    public function refundOrder(Order $order): bool
    {
        if (! $order->canBeRefunded()) {
            throw new \Exception('This order cannot be refunded');
        }

        return $this->orderRepository->updateStatus($order, 'refunded');
    }

    /**
     * Get order statistics.
     */
    public function getStatistics(): array
    {
        return $this->orderRepository->getStatistics();
    }

    /**
     * Get total sales for a date range.
     */
    public function getTotalSales(?string $startDate = null, ?string $endDate = null): float
    {
        return $this->orderRepository->getTotalSales($startDate, $endDate);
    }

    /**
     * Calculate tax for an order.
     *
     * Note: This is a placeholder implementation.
     * Should be replaced with real tax calculation service.
     */
    protected function calculateTax(float $subtotal, string $country, string $state): float
    {
        // Placeholder: 10% tax
        // In production, use a tax service like TaxJar, Avalara, etc.
        return $subtotal * 0.1;
    }
}
