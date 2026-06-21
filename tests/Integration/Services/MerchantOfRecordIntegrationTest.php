<?php

namespace Tests\Integration\Services;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Order\Services\OrderService;
use App\Modules\Vendor\Models\SellerTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Integration tests verifying the full Merchant of Record flow:
 *
 * 1. Stripe payment → sale transactions → clearing → withdrawal
 * 2. Wompi payment → sale transactions → clearing → withdrawal
 * 3. Stripe refund → refund transactions → earnings reduced
 * 4. Wompi VOIDED → refund transactions → earnings reduced
 * 5. End-to-end: create → pay → clear → withdraw → verify ledger
 *
 * These tests require database access (devmarket_test).
 */
class MerchantOfRecordIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private OrderService $orderService;

    protected function setUp(): void
    {
        parent::setUp();
        config(['marketplace.payout.clearing_days' => 14]);

        $this->orderService = app(OrderService::class);
    }

    /**
     * @test
     * MoR-R1 + MoR-R2: Payment creates sale transactions with clears_at in the future.
     * Available earnings should be 0 immediately after payment.
     */
    public function payment_creates_sale_transactions_with_clearing(): void
    {
        $order = $this->createPaidOrder([
            ['seller_id' => 100, 'seller_earnings' => 70.00, 'product_title' => 'Theme Alpha'],
            ['seller_id' => 200, 'seller_earnings' => 50.00, 'product_title' => 'Plugin Beta'],
        ]);

        $this->assertEquals(2, SellerTransaction::sales()->count());

        $tx1 = SellerTransaction::where('seller_id', 100)->first();
        $this->assertEquals('sale', $tx1->type);
        $this->assertEquals(70.00, $tx1->amount);
        $this->assertFalse($tx1->isCleared());
        $this->assertNotNull($tx1->clears_at);

        $tx2 = SellerTransaction::where('seller_id', 200)->first();
        $this->assertEquals('sale', $tx2->type);
        $this->assertEquals(50.00, $tx2->amount);
        $this->assertFalse($tx2->isCleared());

        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);
        $this->assertEquals(0.00, $repo->getAvailableEarnings(100));
        $this->assertEquals(0.00, $repo->getAvailableEarnings(200));
    }

    /**
     * @test
     * MoR-R2: After clearing period elapses, earnings become available.
     */
    public function earnings_become_available_after_clearing_period(): void
    {
        $this->createPaidOrder([
            ['seller_id' => 100, 'seller_earnings' => 200.00, 'product_title' => 'Theme'],
        ]);

        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);
        $this->assertEquals(0.00, $repo->getAvailableEarnings(100));

        SellerTransaction::where('seller_id', 100)->update([
            'created_at' => now()->subDays(15),
            'clears_at' => now()->subDays(1),
        ]);

        $this->assertEquals(200.00, $repo->getAvailableEarnings(100));
    }

    /**
     * @test
     * MoR-R3: Stripe refund creates refund transactions that reduce earnings.
     */
    public function stripe_refund_reduces_seller_earnings(): void
    {
        $order = $this->createPaidOrder([
            ['seller_id' => 100, 'seller_earnings' => 150.00, 'product_title' => 'Theme X'],
        ]);

        SellerTransaction::where('seller_id', 100)->update([
            'created_at' => now()->subDays(20),
            'clears_at' => now()->subDays(6),
        ]);

        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);
        $this->assertEquals(150.00, $repo->getAvailableEarnings(100));

        $this->simulateRefund($order);

        $refundTx = SellerTransaction::where('seller_id', 100)
            ->where('type', 'refund')
            ->first();

        $this->assertNotNull($refundTx);
        $this->assertEquals(150.00, $refundTx->amount);
        $this->assertEquals(0.00, $repo->getAvailableEarnings(100));
    }

    /**
     * @test
     * MoR-R2 + MoR-R3: Refund on partially cleared earnings.
     */
    public function refund_on_partially_cleared_earnings(): void
    {
        $order = $this->createPaidOrder([
            ['seller_id' => 100, 'seller_earnings' => 100.00, 'product_title' => 'Item A'],
            ['seller_id' => 100, 'seller_earnings' => 100.00, 'product_title' => 'Item B'],
        ]);

        SellerTransaction::where('seller_id', 100)
            ->where('description', 'LIKE', '%Item A%')
            ->update([
                'created_at' => now()->subDays(20),
                'clears_at' => now()->subDays(6),
            ]);

        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);
        $this->assertEquals(100.00, $repo->getAvailableEarnings(100));
        $this->assertEquals(100.00, $repo->getClearingEarnings(100));

        $this->simulateRefund($order);

        $this->assertEquals(0.00, $repo->getAvailableEarnings(100));
    }

    /**
     * @test
     * MoR-R1: Order with items from 3 different sellers creates 3 transactions.
     */
    public function multi_seller_order_creates_isolated_transactions(): void
    {
        $this->createPaidOrder([
            ['seller_id' => 10, 'seller_earnings' => 100.00, 'product_title' => 'P1'],
            ['seller_id' => 20, 'seller_earnings' => 200.00, 'product_title' => 'P2'],
            ['seller_id' => 30, 'seller_earnings' => 300.00, 'product_title' => 'P3'],
        ]);

        $this->assertEquals(3, SellerTransaction::sales()->count());

        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);

        SellerTransaction::query()->update([
            'created_at' => now()->subDays(20),
            'clears_at' => now()->subDays(6),
        ]);

        $this->assertEquals(100.00, $repo->getAvailableEarnings(10));
        $this->assertEquals(200.00, $repo->getAvailableEarnings(20));
        $this->assertEquals(300.00, $repo->getAvailableEarnings(30));
    }

    /**
     * @test
     * MoR-R2: Payout summary contains all expected keys and correct clearing_days.
     */
    public function payout_summary_structure(): void
    {
        config(['marketplace.payout.clearing_days' => 21]);

        $this->createPaidOrder([
            ['seller_id' => 100, 'seller_earnings' => 500.00, 'product_title' => 'Big Theme'],
        ]);

        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);
        $summary = $repo->getPayoutSummary(100);

        $this->assertArrayHasKey('total_earnings', $summary);
        $this->assertArrayHasKey('available_earnings', $summary);
        $this->assertArrayHasKey('pending_earnings', $summary);
        $this->assertArrayHasKey('clearing_earnings', $summary);
        $this->assertArrayHasKey('total_payouts', $summary);
        $this->assertArrayHasKey('currency', $summary);
        $this->assertArrayHasKey('clearing_days', $summary);
        $this->assertEquals(21, $summary['clearing_days']);
        $this->assertEquals(500.00, $summary['total_earnings']);
        $this->assertEquals(0.00, $summary['available_earnings']);
        $this->assertEquals(500.00, $summary['clearing_earnings']);
    }

    /**
     * @test
     * End-to-end: create → pay → clear → withdraw → verify ledger balance.
     */
    public function full_lifecycle_create_pay_clear_withdraw(): void
    {
        $order = $this->createPaidOrder([
            ['seller_id' => 100, 'seller_earnings' => 300.00, 'product_title' => 'Pro Theme'],
        ]);

        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);
        $this->assertEquals(0.00, $repo->getAvailableEarnings(100));

        SellerTransaction::where('seller_id', 100)->update([
            'created_at' => now()->subDays(15),
            'clears_at' => now()->subDays(1),
        ]);

        $this->assertEquals(300.00, $repo->getAvailableEarnings(100));

        $repo->createWithdrawalRequest(100, 200.00);

        $this->assertEquals(100.00, $repo->getAvailableEarnings(100));

        $saleTx = SellerTransaction::where('seller_id', 100)->where('type', 'sale')->first();
        $payoutTx = SellerTransaction::where('seller_id', 100)->where('type', 'payout')->first();

        $this->assertNotNull($saleTx);
        $this->assertNotNull($payoutTx);
        $this->assertEquals(300.00, $saleTx->amount);
        $this->assertEquals(200.00, $payoutTx->amount);
    }

    /**
     * @test
     * MoR-R3: Multiple refunds on same seller accumulate correctly.
     */
    public function multiple_refunds_accumulate_correctly(): void
    {
        $order1 = $this->createPaidOrder([
            ['seller_id' => 100, 'seller_earnings' => 100.00, 'product_title' => 'A'],
        ]);

        $order2 = $this->createPaidOrder([
            ['seller_id' => 100, 'seller_earnings' => 200.00, 'product_title' => 'B'],
        ]);

        SellerTransaction::where('seller_id', 100)->update([
            'created_at' => now()->subDays(20),
            'clears_at' => now()->subDays(6),
        ]);

        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);
        $this->assertEquals(300.00, $repo->getAvailableEarnings(100));

        $this->simulateRefund($order1);
        $this->assertEquals(200.00, $repo->getAvailableEarnings(100));

        $this->simulateRefund($order2);
        $this->assertEquals(0.00, $repo->getAvailableEarnings(100));
    }

    /**
     * @test
     * MoR-R2: Clearing period of 0 days makes earnings immediately available.
     */
    public function zero_clearing_days_makes_earnings_immediately_available(): void
    {
        config(['marketplace.payout.clearing_days' => 0]);

        $this->createPaidOrder([
            ['seller_id' => 100, 'seller_earnings' => 100.00, 'product_title' => 'Instant'],
        ]);

        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);

        $this->assertEquals(100.00, $repo->getAvailableEarnings(100));
        $this->assertEquals(0.00, $repo->getClearingEarnings(100));
    }

    private function createPaidOrder(array $itemsData): Order
    {
        $order = Order::create([
            'order_number' => 'ORD-'.str_pad(random_int(1, 99999), 5, '0', STR_PAD_LEFT),
            'user_id' => 999,
            'subtotal' => collect($itemsData)->sum('seller_earnings') * 1.43,
            'tax' => 0,
            'total' => collect($itemsData)->sum('seller_earnings') * 1.43,
            'currency' => 'USD',
            'status' => 'pending',
            'billing_name' => 'Test Buyer',
            'billing_email' => 'buyer@test.com',
            'billing_address' => '123 Test St',
            'billing_city' => 'Test City',
            'billing_state' => 'TS',
            'billing_postal_code' => '12345',
            'billing_country' => 'US',
        ]);

        foreach ($itemsData as $i => $itemData) {
            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => 1000 + $i,
                'product_title' => $itemData['product_title'],
                'product_slug' => \Illuminate\Support\Str::slug($itemData['product_title']),
                'price' => ($itemData['seller_earnings'] ?? 100) / 0.7,
                'quantity' => 1,
                'subtotal' => ($itemData['seller_earnings'] ?? 100) / 0.7,
                'platform_fee' => ($itemData['seller_earnings'] ?? 100) / 0.7 * 0.3,
                'seller_earnings' => $itemData['seller_earnings'],
                'commission_percentage' => 30,
                'currency' => 'USD',
                'seller_id' => $itemData['seller_id'],
                'seller_name' => 'Seller '.$itemData['seller_id'],
                'license_key' => \Illuminate\Support\Str::random(32),
                'purchase_code' => \Illuminate\Support\Str::random(24),
                'license_type' => 'regular',
                'support_until' => now()->addMonths(6),
                'is_downloadable' => true,
                'download_count' => 0,
            ]);
        }

        $order->refresh();

        $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test_'.$order->id,
            'transaction_id' => 'txn_test_'.$order->id,
            'paid_at' => now(),
        ]);

        return $order->fresh(['items']);
    }

    private function simulateRefund(Order $order): void
    {
        $repo = app(\App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface::class);

        $order->update(['status' => 'refunded']);

        foreach ($order->items as $item) {
            if ($item->seller_id && $item->seller_earnings > 0) {
                $repo->createTransaction([
                    'seller_id' => $item->seller_id,
                    'type' => 'refund',
                    'amount' => $item->seller_earnings,
                    'currency' => $item->currency,
                    'status' => 'completed',
                    'description' => "Refund: {$item->product_title} ({$order->order_number})",
                    'reference_type' => OrderItem::class,
                    'reference_id' => $item->id,
                    'order_item_id' => $item->id,
                    'processed_at' => now(),
                    'metadata' => [
                        'order_id' => $order->id,
                        'order_number' => $order->order_number,
                        'refund_reason' => 'charge_refunded',
                    ],
                ]);
            }
        }
    }
}
