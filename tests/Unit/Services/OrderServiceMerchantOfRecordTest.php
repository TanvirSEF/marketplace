<?php

namespace Tests\Unit\Services;

use App\Modules\Order\Contracts\OrderRepositoryInterface;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Order\Services\OrderService;
use App\Modules\Product\Contracts\ProductRepositoryInterface;
use App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface;
use App\Modules\Vendor\Models\SellerTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery;
use Tests\TestCase;

/**
 * Requirement: MoR-R1 — When a customer payment is confirmed, the platform
 * (acting as Merchant of Record) must create a SellerTransaction ledger entry
 * of type 'sale' for each order item, recording the seller's net earnings
 * after commission deduction.
 *
 * Requirement: MoR-R2 — Each sale transaction must have a clears_at timestamp
 * set to now + clearing_days, making the earnings non-withdrawable until the
 * clearing period elapses.
 */
class OrderServiceMerchantOfRecordTest extends TestCase
{
    use RefreshDatabase;

    private OrderService $orderService;

    private $mockOrderRepo;

    private $mockProductRepo;

    private $mockSellerPaymentRepo;

    protected function setUp(): void
    {
        parent::setUp();

        $this->mockOrderRepo = Mockery::mock(OrderRepositoryInterface::class);
        $this->mockProductRepo = Mockery::mock(ProductRepositoryInterface::class);
        $this->mockSellerPaymentRepo = Mockery::mock(SellerPaymentRepositoryInterface::class);

        $this->orderService = new OrderService(
            $this->mockOrderRepo,
            $this->mockProductRepo,
            $this->mockSellerPaymentRepo
        );
    }

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    /**
     * @test
     * MoR-R1: Sale transaction created for each order item on payment.
     */
    public function it_creates_seller_transaction_for_each_order_item_on_payment(): void
    {
        $order = $this->createMockOrderWithItems([
            ['seller_id' => 10, 'seller_earnings' => 70.00, 'product_title' => 'Theme A'],
            ['seller_id' => 20, 'seller_earnings' => 50.00, 'product_title' => 'Plugin B'],
        ]);

        $this->mockOrderRepo
            ->shouldReceive('markAsPaid')
            ->once()
            ->andReturn(true);

        $this->mockProductRepo
            ->shouldReceive('incrementSales')
            ->twice();

        $this->mockSellerPaymentRepo
            ->shouldReceive('createTransaction')
            ->twice()
            ->andReturn(SellerTransaction::factory()->make());

        $result = $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test',
            'transaction_id' => 'txn_test',
            'paid_at' => now(),
        ]);

        $this->assertTrue($result);
    }

    /**
     * @test
     * MoR-R2: Sale transaction has clears_at set to now + clearing_days.
     */
    public function it_sets_clears_at_to_clearing_period_from_config(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);

        $order = $this->createMockOrderWithItems([
            ['seller_id' => 10, 'seller_earnings' => 100.00, 'product_title' => 'Product'],
        ]);

        $this->mockOrderRepo->shouldReceive('markAsPaid')->andReturn(true);
        $this->mockProductRepo->shouldReceive('incrementSales');
        $this->mockSellerPaymentRepo->shouldReceive('createTransactions');

        $capturedData = null;
        $this->mockSellerPaymentRepo
            ->shouldReceive('createTransaction')
            ->once()
            ->andReturnUsing(function (array $data) use (&$capturedData) {
                $capturedData = $data;

                return SellerTransaction::factory()->make($data);
            });

        $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test',
            'transaction_id' => 'txn_test',
            'paid_at' => now(),
        ]);

        $this->assertNotNull($capturedData['clears_at']);
        $this->assertEquals(
            now()->addDays(14)->format('Y-m-d'),
            $capturedData['clears_at']->format('Y-m-d')
        );
    }

    /**
     * @test
     * MoR-R2: Custom clearing_days config is respected.
     */
    public function it_respects_custom_clearing_days_config(): void
    {
        config(['marketplace.payout.clearing_days' => 7]);

        $order = $this->createMockOrderWithItems([
            ['seller_id' => 10, 'seller_earnings' => 100.00, 'product_title' => 'Product'],
        ]);

        $this->mockOrderRepo->shouldReceive('markAsPaid')->andReturn(true);
        $this->mockProductRepo->shouldReceive('incrementSales');

        $capturedData = null;
        $this->mockSellerPaymentRepo
            ->shouldReceive('createTransaction')
            ->once()
            ->andReturnUsing(function (array $data) use (&$capturedData) {
                $capturedData = $data;

                return SellerTransaction::factory()->make($data);
            });

        $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test',
            'transaction_id' => 'txn_test',
            'paid_at' => now(),
        ]);

        $this->assertEquals(
            now()->addDays(7)->format('Y-m-d'),
            $capturedData['clears_at']->format('Y-m-d')
        );
    }

    /**
     * @test
     * MoR-R1: Transaction uses seller_earnings (net of commission), not gross.
     */
    public function it_records_seller_earnings_not_gross_price(): void
    {
        $order = $this->createMockOrderWithItems([
            ['seller_id' => 10, 'seller_earnings' => 70.00, 'price' => 100.00, 'product_title' => 'Product'],
        ]);

        $this->mockOrderRepo->shouldReceive('markAsPaid')->andReturn(true);
        $this->mockProductRepo->shouldReceive('incrementSales');

        $capturedData = null;
        $this->mockSellerPaymentRepo
            ->shouldReceive('createTransaction')
            ->once()
            ->andReturnUsing(function (array $data) use (&$capturedData) {
                $capturedData = $data;

                return SellerTransaction::factory()->make($data);
            });

        $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test',
            'transaction_id' => 'txn_test',
            'paid_at' => now(),
        ]);

        $this->assertEquals(70.00, $capturedData['amount']);
        $this->assertEquals('sale', $capturedData['type']);
    }

    /**
     * @test
     * MoR-R1: No transaction created if order payment marking fails.
     */
    public function it_does_not_create_transactions_if_payment_marking_fails(): void
    {
        $order = $this->createMockOrderWithItems([
            ['seller_id' => 10, 'seller_earnings' => 70.00, 'product_title' => 'Product'],
        ]);

        $this->mockOrderRepo
            ->shouldReceive('markAsPaid')
            ->once()
            ->andReturn(false);

        $this->mockSellerPaymentRepo
            ->shouldNotReceive('createTransaction');

        $result = $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test',
            'transaction_id' => 'txn_test',
            'paid_at' => now(),
        ]);

        $this->assertFalse($result);
    }

    /**
     * @test
     * MoR-R1: No transaction created for order items with zero seller earnings.
     */
    public function it_skips_items_with_zero_seller_earnings(): void
    {
        $order = $this->createMockOrderWithItems([
            ['seller_id' => 10, 'seller_earnings' => 0, 'product_title' => 'Free Product'],
        ]);

        $this->mockOrderRepo->shouldReceive('markAsPaid')->andReturn(true);
        $this->mockProductRepo->shouldReceive('incrementSales');

        $this->mockSellerPaymentRepo
            ->shouldNotReceive('createTransaction');

        $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test',
            'transaction_id' => 'txn_test',
            'paid_at' => now(),
        ]);
    }

    /**
     * @test
     * MoR-R1: No transaction created for items without a seller_id.
     */
    public function it_skips_items_without_seller_id(): void
    {
        $order = $this->createMockOrderWithItems([
            ['seller_id' => null, 'seller_earnings' => 50.00, 'product_title' => 'Orphan Item'],
        ]);

        $this->mockOrderRepo->shouldReceive('markAsPaid')->andReturn(true);
        $this->mockProductRepo->shouldReceive('incrementSales');

        $this->mockSellerPaymentRepo
            ->shouldNotReceive('createTransaction');

        $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test',
            'transaction_id' => 'txn_test',
            'paid_at' => now(),
        ]);
    }

    /**
     * @test
     * MoR-R1: Transaction metadata includes order and commission details.
     */
    public function it_includes_commission_metadata_in_transaction(): void
    {
        $order = $this->createMockOrderWithItems([
            ['seller_id' => 10, 'seller_earnings' => 70.00, 'platform_fee' => 30.00, 'commission_percentage' => 30.00, 'product_title' => 'Theme X'],
        ]);

        $this->mockOrderRepo->shouldReceive('markAsPaid')->andReturn(true);
        $this->mockProductRepo->shouldReceive('incrementSales');

        $capturedData = null;
        $this->mockSellerPaymentRepo
            ->shouldReceive('createTransaction')
            ->once()
            ->andReturnUsing(function (array $data) use (&$capturedData) {
                $capturedData = $data;

                return SellerTransaction::factory()->make($data);
            });

        $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test',
            'transaction_id' => 'txn_test',
            'paid_at' => now(),
        ]);

        $this->assertEquals($order->id, $capturedData['metadata']['order_id']);
        $this->assertEquals($order->order_number, $capturedData['metadata']['order_number']);
        $this->assertEquals(30.00, $capturedData['metadata']['platform_fee']);
        $this->assertEquals(30.00, $capturedData['metadata']['commission_percentage']);
        $this->assertEquals(OrderItem::class, $capturedData['reference_type']);
    }

    /**
     * @test
     * MoR-R1: Transaction description includes product title and order number.
     */
    public function it_generates_human_readable_description(): void
    {
        $order = $this->createMockOrderWithItems([
            ['seller_id' => 10, 'seller_earnings' => 70.00, 'product_title' => 'Super Theme'],
        ]);

        $this->mockOrderRepo->shouldReceive('markAsPaid')->andReturn(true);
        $this->mockProductRepo->shouldReceive('incrementSales');

        $capturedData = null;
        $this->mockSellerPaymentRepo
            ->shouldReceive('createTransaction')
            ->once()
            ->andReturnUsing(function (array $data) use (&$capturedData) {
                $capturedData = $data;

                return SellerTransaction::factory()->make($data);
            });

        $this->orderService->processPayment($order, [
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_test',
            'transaction_id' => 'txn_test',
            'paid_at' => now(),
        ]);

        $this->assertStringContainsString('Super Theme', $capturedData['description']);
        $this->assertStringContainsString($order->order_number, $capturedData['description']);
    }

    /**
     * Helper: Create a mock Order with items matching the given seller data.
     */
    private function createMockOrderWithItems(array $itemsData): Order
    {
        $order = Mockery::mock(Order::class)->makePartial();
        $order->id = 1;
        $order->order_number = 'ORD-2026-0001';
        $order->status = 'pending';

        $items = collect($itemsData)->map(function ($itemData, $index) {
            $item = Mockery::mock(OrderItem::class)->makePartial();
            $item->id = $index + 1;
            $item->seller_id = $itemData['seller_id'] ?? null;
            $item->seller_earnings = $itemData['seller_earnings'] ?? 0;
            $item->platform_fee = $itemData['platform_fee'] ?? 30.00;
            $item->commission_percentage = $itemData['commission_percentage'] ?? 30.00;
            $item->product_title = $itemData['product_title'] ?? 'Test Product';
            $item->product_id = $itemData['product_id'] ?? 100 + $index;
            $item->price = $itemData['price'] ?? 100.00;
            $item->currency = 'USD';
            $item->quantity = 1;
            $item->product = Mockery::mock('product');

            $item->shouldReceive('activateLicense')->once();

            return $item;
        });

        $order->items = $items;

        return $order;
    }
}
