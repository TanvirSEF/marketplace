<?php

namespace Tests\Unit\Api;

use App\Modules\Api\Repositories\PurchaseVerificationRepository;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PurchaseVerificationRepositoryTest extends TestCase
{
    use RefreshDatabase;

    protected PurchaseVerificationRepository $repository;

    protected function setUp(): void
    {
        parent::setUp();
        $this->repository = new PurchaseVerificationRepository();
    }

    #[Test]
    public function findByPurchaseCode_returns_order_item_when_found()
    {
        $orderItem = OrderItem::factory()->create([
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
        ]);

        $result = $this->repository->findByPurchaseCode('A1B2-C3D4-E5F6-7890');

        $this->assertNotNull($result);
        $this->assertEquals($orderItem->id, $result->id);
        $this->assertEquals('A1B2-C3D4-E5F6-7890', $result->purchase_code);
    }

    #[Test]
    public function findByPurchaseCode_returns_null_when_not_found()
    {
        $result = $this->repository->findByPurchaseCode('NOT-EXISTS-1234-5678');

        $this->assertNull($result);
    }

    #[Test]
    public function findByPurchaseCode_is_case_insensitive()
    {
        OrderItem::factory()->create([
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
        ]);

        // Lowercase input should find uppercase code
        $result = $this->repository->findByPurchaseCode('a1b2-c3d4-e5f6-7890');

        $this->assertNotNull($result);
        $this->assertEquals('A1B2-C3D4-E5F6-7890', $result->purchase_code);
    }

    #[Test]
    public function findByPurchaseCode_loads_required_relationships()
    {
        $buyer = User::factory()->create();
        $order = Order::factory()->create(['user_id' => $buyer->id]);
        $product = Product::factory()->create();
        $seller = User::factory()->create();

        OrderItem::factory()->create([
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
        ]);

        $result = $this->repository->findByPurchaseCode('A1B2-C3D4-E5F6-7890');

        $this->assertTrue($result->relationLoaded('order'));
        $this->assertTrue($result->order->relationLoaded('user'));
        $this->assertTrue($result->relationLoaded('product'));
        $this->assertTrue($result->relationLoaded('seller'));
    }

    #[Test]
    public function belongsToSeller_returns_true_when_seller_matches()
    {
        $seller = User::factory()->create();
        $orderItem = OrderItem::factory()->create([
            'seller_id' => $seller->id,
        ]);

        $result = $this->repository->belongsToSeller($orderItem, $seller->id);

        $this->assertTrue($result);
    }

    #[Test]
    public function belongsToSeller_returns_false_when_seller_does_not_match()
    {
        $seller = User::factory()->create();
        $product = Product::factory()->create(['seller_id' => $seller->id]);
        $order = Order::factory()->create();
        
        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'seller_id' => $seller->id,
        ]);

        $result = $this->repository->belongsToSeller($orderItem, 999);

        $this->assertFalse($result);
    }

    #[Test]
    public function generatePurchaseCode_returns_valid_format()
    {
        $code = $this->repository->generatePurchaseCode();

        // Should match format: XXXX-XXXX-XXXX-XXXX
        $this->assertMatchesRegularExpression(
            '/^[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/',
            $code
        );
    }

    #[Test]
    public function generatePurchaseCode_returns_unique_codes()
    {
        $codes = [];
        for ($i = 0; $i < 100; $i++) {
            $codes[] = $this->repository->generatePurchaseCode();
        }

        $uniqueCodes = array_unique($codes);
        $this->assertCount(100, $uniqueCodes, 'All generated codes should be unique');
    }

    #[Test]
    public function generatePurchaseCode_ensures_uniqueness_against_existing_codes()
    {
        // Create an existing code
        OrderItem::factory()->create([
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
        ]);

        $code = $this->repository->generatePurchaseCode();

        // Should not return the existing code
        $this->assertNotEquals('A1B2-C3D4-E5F6-7890', $code);
    }

    #[Test]
    public function getSellerOrderItems_returns_paginated_results()
    {
        $seller = User::factory()->create();
        OrderItem::factory()->count(20)->create([
            'seller_id' => $seller->id,
        ]);

        $result = $this->repository->getSellerOrderItems($seller->id, 15);

        $this->assertInstanceOf(\Illuminate\Contracts\Pagination\LengthAwarePaginator::class, $result);
        $this->assertEquals(15, $result->perPage());
        $this->assertEquals(20, $result->total());
    }

    #[Test]
    public function getSellerOrderItems_only_returns_items_for_specified_seller()
    {
        $seller1 = User::factory()->create();
        $seller2 = User::factory()->create();

        OrderItem::factory()->count(5)->create(['seller_id' => $seller1->id]);
        OrderItem::factory()->count(3)->create(['seller_id' => $seller2->id]);

        $result = $this->repository->getSellerOrderItems($seller1->id, 15);

        $this->assertEquals(5, $result->total());
        foreach ($result->items() as $item) {
            $this->assertEquals($seller1->id, $item->seller_id);
        }
    }

    #[Test]
    public function getSellerOrderItems_orders_by_created_at_desc()
    {
        $seller = User::factory()->create();

        $oldItem = OrderItem::factory()->create([
            'seller_id' => $seller->id,
            'created_at' => now()->subDays(2),
        ]);
        $newItem = OrderItem::factory()->create([
            'seller_id' => $seller->id,
            'created_at' => now(),
        ]);
        $middleItem = OrderItem::factory()->create([
            'seller_id' => $seller->id,
            'created_at' => now()->subDay(),
        ]);

        $result = $this->repository->getSellerOrderItems($seller->id, 15);

        $items = $result->items();
        $this->assertEquals($newItem->id, $items[0]->id);
        $this->assertEquals($middleItem->id, $items[1]->id);
        $this->assertEquals($oldItem->id, $items[2]->id);
    }

    #[Test]
    public function getBuyerPurchaseCodes_returns_completed_orders_only()
    {
        $buyer = User::factory()->create();
        $completedOrder = Order::factory()->create([
            'user_id' => $buyer->id,
            'status' => 'completed',
        ]);
        $pendingOrder = Order::factory()->create([
            'user_id' => $buyer->id,
            'status' => 'pending',
        ]);

        OrderItem::factory()->create([
            'order_id' => $completedOrder->id,
            'purchase_code' => 'CODE-COMPLETE-1234',
        ]);
        OrderItem::factory()->create([
            'order_id' => $pendingOrder->id,
            'purchase_code' => 'CODE-PENDING-1234',
        ]);

        $result = $this->repository->getBuyerPurchaseCodes($buyer->id);

        $this->assertCount(1, $result);
        $this->assertEquals('CODE-COMPLETE-1234', $result->first()->purchase_code);
    }

    #[Test]
    public function getBuyerPurchaseCodes_only_returns_items_with_purchase_codes()
    {
        $buyer = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $buyer->id,
            'status' => 'completed',
        ]);

        OrderItem::factory()->create([
            'order_id' => $order->id,
            'purchase_code' => 'VALID-CODE-1234-5678',
        ]);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'purchase_code' => null,
        ]);

        $result = $this->repository->getBuyerPurchaseCodes($buyer->id);

        $this->assertCount(1, $result);
        $this->assertEquals('VALID-CODE-1234-5678', $result->first()->purchase_code);
    }

    #[Test]
    public function updateSupportUntil_updates_the_date()
    {
        $orderItem = OrderItem::factory()->create([
            'support_until' => now(),
        ]);

        $newDate = now()->addYear();
        $result = $this->repository->updateSupportUntil($orderItem, $newDate);

        $this->assertTrue($result);
        $this->assertEquals(
            $newDate->format('Y-m-d'),
            $orderItem->fresh()->support_until->format('Y-m-d')
        );
    }

    #[Test]
    public function markAsRefunded_sets_refunded_at_timestamp()
    {
        $orderItem = OrderItem::factory()->create([
            'refunded_at' => null,
        ]);

        $result = $this->repository->markAsRefunded($orderItem);

        $this->assertTrue($result);
        $this->assertNotNull($orderItem->fresh()->refunded_at);
    }

    #[Test]
    public function getSellerVerificationStats_returns_correct_counts()
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();

        // Create completed orders with items
        $completedOrder = Order::factory()->create([
            'user_id' => $buyer->id,
            'status' => 'completed',
        ]);

        // Active licenses (completed, not refunded, support active)
        OrderItem::factory()->count(5)->create([
            'order_id' => $completedOrder->id,
            'seller_id' => $seller->id,
            'refunded_at' => null,
            'support_until' => now()->addYear(),
        ]);

        // Expired support (completed, not refunded, support expired)
        OrderItem::factory()->count(3)->create([
            'order_id' => $completedOrder->id,
            'seller_id' => $seller->id,
            'refunded_at' => null,
            'support_until' => now()->subDay(),
        ]);

        // Refunded licenses
        OrderItem::factory()->count(2)->create([
            'seller_id' => $seller->id,
            'refunded_at' => now(),
        ]);

        $stats = $this->repository->getSellerVerificationStats($seller->id);

        $this->assertEquals(8, $stats['total_sales']); // 5 + 3 completed
        $this->assertEquals(5, $stats['active_licenses']); // 5 with active support
        $this->assertEquals(2, $stats['refunded_licenses']);
        $this->assertEquals(3, $stats['expired_support']); // 3 with expired support
    }
}
