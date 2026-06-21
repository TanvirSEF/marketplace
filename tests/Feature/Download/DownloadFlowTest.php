<?php

namespace Tests\Feature\Download;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductFile;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class DownloadFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('private');
    }

    /** @test */
    public function authenticated_user_can_request_download_url_for_own_order(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();
        ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/test.zip',
            'file_size' => 1024000,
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
        $response = $this->actingAs($user)->postJson("/order-items/{$orderItem->id}/download");

        // Assert
        $response->assertOk();
        $response->assertJsonStructure([
            'success',
            'data' => [
                'url',
                'expires_at',
                'file_size',
                'version',
            ],
        ]);
    }

    /** @test */
    public function guest_cannot_request_download_url(): void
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

        // Act
        $response = $this->postJson("/order-items/{$orderItem->id}/download");

        // Assert
        $response->assertUnauthorized();
    }

    /** @test */
    public function user_cannot_request_download_for_another_users_order(): void
    {
        // Arrange
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $product = Product::factory()->create();
        ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/test.zip',
        ]);
        Storage::disk('private')->put('products/test.zip', 'test content');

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
        $response = $this->actingAs($intruder)->postJson("/order-items/{$orderItem->id}/download");

        // Assert
        $response->assertStatus(400);
        $response->assertJsonFragment(['success' => false]);
    }

    /** @test */
    public function download_count_increments_after_successful_download(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();
        $productFile = ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/test.zip',
        ]);

        Storage::disk('private')->put('products/test.zip', 'test content');

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
            'download_count' => 0,
        ]);

        // Get signed URL
        $urlResponse = $this->actingAs($user)->postJson("/order-items/{$orderItem->id}/download");
        $downloadUrl = $urlResponse->json('data.url');

        // Act - Download the file
        $this->actingAs($user)->get($downloadUrl);

        // Assert
        $this->assertEquals(1, $orderItem->fresh()->download_count);
    }

    /** @test */
    public function user_cannot_download_after_limit_reached(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();
        ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/test.zip',
        ]);
        Storage::disk('private')->put('products/test.zip', 'test content');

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

        // Act
        $response = $this->actingAs($user)->postJson("/order-items/{$orderItem->id}/download");

        // Assert
        $response->assertStatus(400);
        $response->assertJsonFragment(['success' => false]);
    }

    /** @test */
    public function user_cannot_download_expired_item(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();
        ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/test.zip',
        ]);
        Storage::disk('private')->put('products/test.zip', 'test content');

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

        // Act
        $response = $this->actingAs($user)->postJson("/order-items/{$orderItem->id}/download");

        // Assert
        $response->assertStatus(400);
        $response->assertJsonFragment(['success' => false]);
    }

    /** @test */
    public function download_statistics_are_accurate(): void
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
            'download_limit' => 10,
        ]);

        // Act
        $response = $this->actingAs($user)->getJson("/order-items/{$orderItem->id}/download-stats");

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'data' => [
                'download_count' => 3,
                'download_limit' => 10,
                'downloads_remaining' => 7,
                'can_download' => true,
            ],
        ]);
    }

    /** @test */
    public function pending_order_items_cannot_be_downloaded(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();
        ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/test.zip',
        ]);
        Storage::disk('private')->put('products/test.zip', 'test content');

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'pending',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
        ]);

        // Act
        $response = $this->actingAs($user)->postJson("/order-items/{$orderItem->id}/download");

        // Assert
        $response->assertStatus(400);
        $response->assertJsonFragment(['success' => false]);
    }

    /** @test */
    public function expired_signed_url_cannot_be_used(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();
        $productFile = ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/test.zip',
        ]);
        Storage::disk('private')->put('products/test.zip', 'test content');

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
        ]);

        // Create an expired signed URL
        $expiredUrl = URL::temporarySignedRoute(
            'download.file',
            now()->subMinute(),
            [
                'orderItem' => $orderItem->id,
                'productFile' => $productFile->id,
            ]
        );

        // Act
        $response = $this->actingAs($user)->get($expiredUrl);

        // Assert
        $response->assertUnauthorized();
    }

    /** @test */
    public function complete_download_workflow_works_end_to_end(): void
    {
        // Arrange
        $user = User::factory()->create();
        $product = Product::factory()->create();
        $productFile = ProductFile::factory()->create([
            'product_id' => $product->id,
            'storage_path' => 'products/complete-test.zip',
            'file_size' => 2048000,
            'version' => '2.0.0',
        ]);

        Storage::disk('private')->put('products/complete-test.zip', 'complete test content');

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'completed',
        ]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'is_downloadable' => true,
            'download_count' => 0,
            'download_limit' => 3,
        ]);

        // Step 1: Request download URL
        $urlResponse = $this->actingAs($user)->postJson("/order-items/{$orderItem->id}/download");
        $urlResponse->assertOk();
        $downloadData = $urlResponse->json('data');

        $this->assertEquals(2048000, $downloadData['file_size']);
        $this->assertEquals('2.0.0', $downloadData['version']);

        // Step 2: Use signed URL to download
        $downloadResponse = $this->actingAs($user)->get($downloadData['url']);
        $downloadResponse->assertOk();
        $downloadResponse->assertHeader('Content-Type', 'application/zip');

        // Step 3: Verify download count incremented
        $this->assertEquals(1, $orderItem->fresh()->download_count);

        // Step 4: Verify stats are updated
        $statsResponse = $this->actingAs($user)->getJson("/order-items/{$orderItem->id}/download-stats");
        $statsResponse->assertOk();
        $statsResponse->assertJson([
            'data' => [
                'download_count' => 1,
                'downloads_remaining' => 2,
                'can_download' => true,
            ],
        ]);
    }
}
