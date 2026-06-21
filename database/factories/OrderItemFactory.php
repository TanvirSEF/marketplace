<?php

namespace Database\Factories;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Modules\Order\Models\OrderItem>
 */
class OrderItemFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = OrderItem::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $product = Product::factory()->create();
        $product->load('seller'); // Ensure seller relationship is loaded
        $price = fake()->randomFloat(2, 10, 500);
        $quantity = fake()->numberBetween(1, 3);

        return [
            'order_id' => Order::factory(),
            'product_id' => $product->id,
            'product_title' => $product->title,
            'product_slug' => $product->slug,
            'product_description' => $product->description ?? $product->short_description,
            'product_image_url' => $product->main_image_url,
            'product_version' => '1.0.0',
            'price' => $price,
            'quantity' => $quantity,
            'subtotal' => $price * $quantity,
            'currency' => 'USD',
            'seller_id' => $product->seller_id,
            'seller_name' => $product->seller->name,
            'license_key' => OrderItem::generateLicenseKey(),
            'license_activated_at' => null,
            'is_downloadable' => true,
            'download_count' => 0,
            'download_limit' => 5,
            'download_expires_at' => now()->addDays(30),
            'purchase_code' => OrderItem::generatePurchaseCode(),
            'license_type' => fake()->randomElement(['regular', 'extended']),
            'support_until' => now()->addMonths(6),
            'refunded_at' => null,
        ];
    }

    /**
     * Indicate that the license is activated.
     */
    public function activated(): static
    {
        return $this->state(fn (array $attributes) => [
            'license_activated_at' => now()->subDays(fake()->numberBetween(1, 30)),
        ]);
    }

    /**
     * Indicate that the item is not downloadable.
     */
    public function notDownloadable(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_downloadable' => false,
            'download_count' => 0,
            'download_limit' => null,
            'download_expires_at' => null,
        ]);
    }

    /**
     * Indicate that downloads are expired.
     */
    public function downloadExpired(): static
    {
        return $this->state(fn (array $attributes) => [
            'download_expires_at' => now()->subDays(1),
        ]);
    }

    /**
     * Indicate that download limit is reached.
     */
    public function downloadLimitReached(): static
    {
        return $this->state(fn (array $attributes) => [
            'download_count' => $attributes['download_limit'] ?? 5,
        ]);
    }

    /**
     * Indicate that the item is refunded.
     */
    public function refunded(): static
    {
        return $this->state(fn (array $attributes) => [
            'refunded_at' => now(),
        ]);
    }

    /**
     * Indicate that the item has an extended license.
     */
    public function extendedLicense(): static
    {
        return $this->state(fn (array $attributes) => [
            'license_type' => 'extended',
        ]);
    }

    /**
     * Indicate that support has expired.
     */
    public function supportExpired(): static
    {
        return $this->state(fn (array $attributes) => [
            'support_until' => now()->subDay(),
        ]);
    }

    /**
     * Indicate lifetime support (no expiration).
     */
    public function lifetimeSupport(): static
    {
        return $this->state(fn (array $attributes) => [
            'support_until' => null,
        ]);
    }
}
