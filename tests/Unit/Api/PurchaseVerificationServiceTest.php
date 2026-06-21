<?php

namespace Tests\Unit\Api;

use App\Modules\Api\Contracts\PurchaseVerificationRepositoryInterface;
use App\Modules\Api\Services\PurchaseVerificationService;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery;
use Mockery\MockInterface;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PurchaseVerificationServiceTest extends TestCase
{
    use RefreshDatabase;

    protected PurchaseVerificationService $service;
    /** @var MockInterface&PurchaseVerificationRepositoryInterface */
    protected MockInterface $repositoryMock;

    protected function setUp(): void
    {
        parent::setUp();

        /** @var MockInterface&PurchaseVerificationRepositoryInterface $repositoryMock */
        $this->repositoryMock = Mockery::mock(PurchaseVerificationRepositoryInterface::class);
        $this->service = new PurchaseVerificationService($this->repositoryMock);
    }

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    #[Test]
    public function verifyPurchaseCode_returns_error_for_invalid_code()
    {
        $seller = User::factory()->make(['id' => 1]);

        $this->repositoryMock
            ->expects('findByPurchaseCode')
            ->with('INVALID-CODE')
            ->andReturn(null);

        $result = $this->service->verifyPurchaseCode('INVALID-CODE', $seller);

        $this->assertFalse($result['success']);
        $this->assertEquals('Invalid purchase code', $result['error']);
        $this->assertEquals(404, $result['code']);
    }

    #[Test]
    public function verifyPurchaseCode_returns_error_when_not_seller_item()
    {
        $seller = User::factory()->make(['id' => 1]);
        $orderItem = OrderItem::factory()->make([
            'id' => 1,
            'seller_id' => 999, // Different seller
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
        ]);

        $this->repositoryMock
            ->expects('findByPurchaseCode')
            ->with('A1B2-C3D4-E5F6-7890')
            ->andReturn($orderItem);

        $this->repositoryMock
            ->expects('belongsToSeller')
            ->with($orderItem, 1)
            ->andReturn(false);

        $result = $this->service->verifyPurchaseCode('A1B2-C3D4-E5F6-7890', $seller);

        $this->assertFalse($result['success']);
        $this->assertEquals('This purchase code does not belong to your products', $result['error']);
        $this->assertEquals(403, $result['code']);
    }

    #[Test]
    public function verifyPurchaseCode_returns_error_for_refunded_item()
    {
        $seller = User::factory()->make(['id' => 1]);
        $buyer = User::factory()->make(['id' => 2]);
        $order = Order::factory()->make([
            'id' => 1,
            'user_id' => 2,
            'status' => 'completed',
        ]);
        $order->setRelation('user', $buyer);

        $orderItem = OrderItem::factory()->make([
            'id' => 1,
            'seller_id' => 1,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'refunded_at' => now(),
        ]);
        $orderItem->setRelation('order', $order);

        $this->repositoryMock
            ->expects('findByPurchaseCode')
            ->with('A1B2-C3D4-E5F6-7890')
            ->andReturn($orderItem);

        $this->repositoryMock
            ->expects('belongsToSeller')
            ->with($orderItem, 1)
            ->andReturn(true);

        $result = $this->service->verifyPurchaseCode('A1B2-C3D4-E5F6-7890', $seller);

        $this->assertFalse($result['success']);
        $this->assertEquals('This purchase has been refunded', $result['error']);
        $this->assertEquals(410, $result['code']);
    }

    #[Test]
    public function verifyPurchaseCode_returns_success_for_valid_purchase()
    {
        $seller = User::factory()->make(['id' => 1]);
        $buyer = User::factory()->make([
            'id' => 2,
            'username' => 'testbuyer',
            'email' => 'buyer@test.com',
        ]);
        $order = Order::factory()->make([
            'id' => 1,
            'user_id' => 2,
            'status' => 'completed',
        ]);
        $order->setRelation('user', $buyer);

        $orderItem = OrderItem::factory()->make([
            'id' => 1,
            'seller_id' => 1,
            'product_id' => 100,
            'product_title' => 'Test Product',
            'product_slug' => 'test-product',
            'product_version' => '1.0.0',
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'license_type' => 'regular',
            'price' => 29.99,
            'currency' => 'USD',
            'refunded_at' => null,
            'support_until' => now()->addMonths(6),
            'created_at' => now(),
        ]);
        $orderItem->setRelation('order', $order);

        $this->repositoryMock
            ->expects('findByPurchaseCode')
            ->with('A1B2-C3D4-E5F6-7890')
            ->andReturn($orderItem);

        $this->repositoryMock
            ->expects('belongsToSeller')
            ->with($orderItem, 1)
            ->andReturn(true);

        $result = $this->service->verifyPurchaseCode('A1B2-C3D4-E5F6-7890', $seller);

        $this->assertTrue($result['success']);
        $this->assertArrayHasKey('data', $result);
        $this->assertEquals('A1B2-C3D4-E5F6-7890', $result['data']['purchase_code']);
        $this->assertEquals('regular', $result['data']['license_type']);
        $this->assertEquals(100, $result['data']['item']['id']);
        $this->assertEquals('Test Product', $result['data']['item']['name']);
        $this->assertEquals(29.99, $result['data']['price']['amount']);
        $this->assertEquals('USD', $result['data']['price']['currency']);
    }

    #[Test]
    public function verifyPurchaseCode_returns_active_support_status()
    {
        $seller = User::factory()->make(['id' => 1]);
        $buyer = User::factory()->make(['id' => 2, 'username' => 'buyer', 'email' => 'buyer@test.com']);
        $order = Order::factory()->make(['id' => 1, 'user_id' => 2, 'status' => 'completed']);
        $order->setRelation('user', $buyer);

        $orderItem = OrderItem::factory()->make([
            'id' => 1,
            'seller_id' => 1,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'support_until' => now()->addMonths(6),
            'created_at' => now(),
        ]);
        $orderItem->setRelation('order', $order);

        $this->repositoryMock
            ->expects('findByPurchaseCode')
            ->andReturn($orderItem);

        $this->repositoryMock
            ->expects('belongsToSeller')
            ->andReturn(true);

        $result = $this->service->verifyPurchaseCode('A1B2-C3D4-E5F6-7890', $seller);

        $this->assertTrue($result['success']);
        $this->assertTrue($result['data']['support_active']);
    }

    #[Test]
    public function verifyPurchaseCode_returns_expired_support_status()
    {
        $seller = User::factory()->make(['id' => 1]);
        $buyer = User::factory()->make(['id' => 2, 'username' => 'buyer', 'email' => 'buyer@test.com']);
        $order = Order::factory()->make(['id' => 1, 'user_id' => 2, 'status' => 'completed']);
        $order->setRelation('user', $buyer);

        $orderItem = OrderItem::factory()->make([
            'id' => 1,
            'seller_id' => 1,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'support_until' => now()->subDay(), // Expired
            'created_at' => now(),
        ]);
        $orderItem->setRelation('order', $order);

        $this->repositoryMock
            ->expects('findByPurchaseCode')
            ->andReturn($orderItem);

        $this->repositoryMock
            ->expects('belongsToSeller')
            ->andReturn(true);

        $result = $this->service->verifyPurchaseCode('A1B2-C3D4-E5F6-7890', $seller);

        $this->assertTrue($result['success']);
        $this->assertFalse($result['data']['support_active']);
    }

    #[Test]
    public function verifyPurchaseCode_hashes_buyer_email()
    {
        $seller = User::factory()->make(['id' => 1]);
        $buyer = User::factory()->make([
            'id' => 2,
            'username' => 'buyer',
            'email' => 'test@example.com',
        ]);
        $order = Order::factory()->make(['id' => 1, 'user_id' => 2, 'status' => 'completed']);
        $order->setRelation('user', $buyer);

        $orderItem = OrderItem::factory()->make([
            'id' => 1,
            'seller_id' => 1,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'created_at' => now(),
        ]);
        $orderItem->setRelation('order', $order);

        $this->repositoryMock
            ->expects('findByPurchaseCode')
            ->andReturn($orderItem);

        $this->repositoryMock
            ->expects('belongsToSeller')
            ->andReturn(true);

        $result = $this->service->verifyPurchaseCode('A1B2-C3D4-E5F6-7890', $seller);

        $this->assertTrue($result['success']);
        // Email should be hashed, not plain text
        $this->assertNotEquals('test@example.com', $result['data']['buyer']['email_hash']);
        // Should be a SHA256 hash (64 characters)
        $this->assertEquals(64, strlen($result['data']['buyer']['email_hash']));
    }

    #[Test]
    public function getBuyerPurchaseCodes_returns_formatted_codes()
    {
        $buyer = User::factory()->make(['id' => 1]);

        $orderItem = OrderItem::factory()->make([
            'id' => 1,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'license_type' => 'regular',
            'product_title' => 'Test Product',
            'product_slug' => 'test-product',
            'seller_name' => 'Test Seller',
            'support_until' => now()->addMonths(6),
            'created_at' => now(),
        ]);

        $this->repositoryMock
            ->expects('getBuyerPurchaseCodes')
            ->with(1)
            ->andReturn(new \Illuminate\Database\Eloquent\Collection([$orderItem]));

        $result = $this->service->getBuyerPurchaseCodes($buyer);

        $this->assertIsArray($result);
        $this->assertCount(1, $result);
        $this->assertEquals('A1B2-C3D4-E5F6-7890', $result[0]['purchase_code']);
        $this->assertEquals('regular', $result[0]['license_type']);
        $this->assertEquals('Test Product', $result[0]['product_name']);
    }

    #[Test]
    public function getSellerSales_returns_paginated_data()
    {
        $seller = User::factory()->make(['id' => 1]);

        $orderItem = OrderItem::factory()->make([
            'id' => 1,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'license_type' => 'regular',
            'product_title' => 'Test Product',
            'price' => 29.99,
            'currency' => 'USD',
            'support_until' => now()->addMonths(6),
            'refunded_at' => null,
            'created_at' => now(),
        ]);

        // Create a mock paginator
        $paginator = new \Illuminate\Pagination\LengthAwarePaginator(
            [$orderItem],
            1,
            15,
            1
        );

        $this->repositoryMock
            ->expects('getSellerOrderItems')
            ->with(1, 15)
            ->andReturn($paginator);

        $result = $this->service->getSellerSales($seller, 15);

        $this->assertArrayHasKey('data', $result);
        $this->assertArrayHasKey('meta', $result);
        $this->assertCount(1, $result['data']);
        $this->assertEquals(1, $result['meta']['total']);
        $this->assertEquals(1, $result['meta']['current_page']);
        $this->assertEquals(15, $result['meta']['per_page']);
    }
}
