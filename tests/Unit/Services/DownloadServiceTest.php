<?php

namespace Tests\Unit\Services;

use App\Modules\Download\Services\DownloadService;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductFile;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class DownloadServiceTest extends TestCase
{
    use RefreshDatabase;

    private DownloadService $downloadService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->downloadService = app(DownloadService::class);
    }

    /** @test */
    public function it_generates_signed_download_url_for_valid_order_item(): void
    {
        // Fake storage
        Storage::fake('private');
        
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create(['seller_id' => $user->id]);
        $productFile = ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/test-file.zip',
            'file_size' => 1024000,
            'version' => '1.0.0',
        ]);

        // Create fake file in storage
        Storage::disk('private')->put('products/test-file.zip', 'fake content');

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
            'download_count' => 0,
            'download_limit' => 5,
        ]);

        // Act
        $result = $this->downloadService->generateDownloadUrl($orderItem, $user);

        // Assert
        $this->assertIsArray($result);
        $this->assertArrayHasKey('url', $result);
        $this->assertArrayHasKey('expires_at', $result);
        $this->assertArrayHasKey('file_size', $result);
        $this->assertArrayHasKey('version', $result);
        $this->assertEquals(1024000, $result['file_size']);
        $this->assertEquals('1.0.0', $result['version']);
        $this->assertStringContainsString('signature', $result['url']);
    }

    /** @test */
    public function it_throws_exception_when_user_does_not_own_order(): void
    {
        // Arrange
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $owner->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
        ]);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('You do not have permission to download this product.');
        $this->downloadService->generateDownloadUrl($orderItem, $otherUser);
    }

    /** @test */
    public function it_throws_exception_when_order_is_not_completed(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'pending',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
        ]);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('You do not have permission to download this product.');
        $this->downloadService->generateDownloadUrl($orderItem, $user);
    }

    /** @test */
    public function it_throws_exception_when_item_is_not_downloadable(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => false,
        ]);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('You do not have permission to download this product.');
        $this->downloadService->generateDownloadUrl($orderItem, $user);
    }

    /** @test */
    public function it_throws_exception_when_download_limit_exceeded(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
            'download_count' => 5,
            'download_limit' => 5,
        ]);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Download limit reached for this product.');
        $this->downloadService->generateDownloadUrl($orderItem, $user);
    }

    /** @test */
    public function it_throws_exception_when_download_expired(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
            'download_expires_at' => now()->subDay(),
        ]);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Download link has expired.');
        $this->downloadService->generateDownloadUrl($orderItem, $user);
    }

    /** @test */
    public function it_correctly_verifies_user_can_download(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
            'download_count' => 2,
            'download_limit' => 5,
        ]);

        // Act
        $canDownload = $this->downloadService->canUserDownload($orderItem, $user);

        // Assert
        $this->assertTrue($canDownload);
    }

    /** @test */
    public function it_verifies_user_cannot_download_other_users_order(): void
    {
        // Arrange
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $owner->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
        ]);

        // Act
        $canDownload = $this->downloadService->canUserDownload($orderItem, $otherUser);

        // Assert
        $this->assertFalse($canDownload);
    }

    /** @test */
    public function it_allows_unlimited_downloads_when_limit_is_null(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
            'download_count' => 100,
            'download_limit' => null,
        ]);

        // Act
        $canDownload = $this->downloadService->canUserDownload($orderItem, $user);

        // Assert
        $this->assertTrue($canDownload);
    }

    /** @test */
    public function it_retrieves_download_statistics(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
            'download_count' => 3,
            'download_limit' => 5,
            'download_expires_at' => now()->addDays(30),
        ]);

        // Act
        $stats = $this->downloadService->getDownloadStats($orderItem);

        // Assert
        $this->assertIsArray($stats);
        $this->assertEquals(3, $stats['download_count']);
        $this->assertEquals(5, $stats['download_limit']);
        $this->assertEquals(2, $stats['downloads_remaining']);
        $this->assertTrue($stats['can_download']);
        $this->assertNotNull($stats['download_expires_at']);
    }

    /** @test */
    public function it_shows_unlimited_downloads_in_stats_when_limit_is_null(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
            'download_count' => 10,
            'download_limit' => null,
        ]);

        // Act
        $stats = $this->downloadService->getDownloadStats($orderItem);

        // Assert
        $this->assertNull($stats['download_limit']);
        $this->assertNull($stats['downloads_remaining']);
        $this->assertTrue($stats['can_download']);
    }

    /** @test */
    public function it_throws_exception_when_product_has_no_files(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
        ]);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Product file not found.');
        $this->downloadService->generateDownloadUrl($orderItem, $user);
    }

    /** @test */
    public function it_generates_url_with_one_hour_expiration(): void
    {
        // Fake storage
        Storage::fake('private');
        
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();
        ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/test.zip',
        ]);

        // Create fake file in storage
        Storage::disk('private')->put('products/test.zip', 'fake content');

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
        ]);

        // Act
        $result = $this->downloadService->generateDownloadUrl($orderItem, $user);

        // Assert
        $expiresAt = \Carbon\Carbon::parse($result['expires_at']);
        $expectedExpiration = now()->addHour();
        
        // Allow 1 second tolerance for test execution time
        $this->assertTrue(
            $expiresAt->between(
                $expectedExpiration->copy()->subSecond(),
                $expectedExpiration->copy()->addSecond()
            )
        );
    }
}
