<?php

namespace Database\Factories;

use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductFile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Modules\Product\Models\ProductFile>
 */
class ProductFileFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = ProductFile::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'storage_path' => 'products/' . fake()->uuid() . '.zip',
            'file_size' => fake()->numberBetween(1048576, 104857600), // 1MB to 100MB
            'version' => '1.0.0',
            'is_active' => true,
        ];
    }

    /**
     * Indicate that the file is inactive.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }

    /**
     * Set a specific version for the file.
     */
    public function version(string $version): static
    {
        return $this->state(fn (array $attributes) => [
            'version' => $version,
        ]);
    }
}
