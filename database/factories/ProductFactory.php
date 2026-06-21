<?php

namespace Database\Factories;

use App\Modules\Product\Models\Category;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Modules\Product\Models\Product>
 */
class ProductFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Product::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'seller_id' => User::factory(),
            'category_id' => Category::factory(),
            'title' => fake()->sentence(4),
            'slug' => fake()->unique()->slug(),
            'short_description' => fake()->sentence(10),
            'long_description' => fake()->paragraphs(3, true),
            'rich_description' => '<h2>Features</h2><p>' . fake()->paragraph() . '</p>',
            'demo_url' => fake()->optional()->url(),
            'tech_stack' => fake()->randomElements(['React', 'Vue', 'Laravel', 'TypeScript', 'PHP', 'JavaScript'], 3),
            'key_features' => [
                [
                    'icon' => 'check',
                    'title' => fake()->sentence(3),
                    'description' => fake()->sentence(8),
                ],
                [
                    'icon' => 'star',
                    'title' => fake()->sentence(3),
                    'description' => fake()->sentence(8),
                ],
            ],
            'price' => fake()->randomFloat(2, 9.99, 299.99),
            'currency' => 'USD',
            'status' => 'draft',
            'version' => '1.0.0',
            'main_image_url' => fake()->imageUrl(800, 600, 'product'),
            'gallery_image_urls' => [
                fake()->imageUrl(800, 600, 'screenshot'),
                fake()->imageUrl(800, 600, 'screenshot'),
                fake()->imageUrl(800, 600, 'screenshot'),
            ],
            'total_sales' => 0,
            'average_rating' => 0,
            'rating_count' => 0,
            'is_featured' => false,
        ];
    }

    /**
     * Indicate that the product is published.
     */
    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
        ]);
    }

    /**
     * Indicate that the product is featured.
     */
    public function featured(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_featured' => true,
        ]);
    }

    /**
     * Indicate that the product has sales.
     */
    public function withSales(?int $count = null): static
    {
        return $this->state(fn (array $attributes) => [
            'total_sales' => $count ?? fake()->numberBetween(10, 500),
        ]);
    }

    /**
     * Indicate that the product has ratings.
     */
    public function withRatings(?float $average = null, ?int $count = null): static
    {
        return $this->state(fn (array $attributes) => [
            'average_rating' => $average ?? fake()->randomFloat(2, 3.0, 5.0),
            'rating_count' => $count ?? fake()->numberBetween(5, 100),
        ]);
    }
}
