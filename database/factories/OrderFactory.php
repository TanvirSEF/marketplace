<?php

namespace Database\Factories;

use App\Modules\Order\Models\Order;
use App\Modules\User\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Modules\Order\Models\Order>
 */
class OrderFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Order::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'order_number' => 'ORD-' . strtoupper(fake()->unique()->bothify('########')),
            'status' => 'pending',
            'currency' => 'USD',
            'subtotal' => fake()->randomFloat(2, 10, 500),
            'tax' => fake()->randomFloat(2, 0, 50),
            'total' => function (array $attributes) {
                return $attributes['subtotal'] + $attributes['tax'];
            },
            'billing_name' => fake()->name(),
            'billing_email' => fake()->safeEmail(),
            'billing_address' => fake()->streetAddress(),
            'billing_city' => fake()->city(),
            'billing_state' => fake()->stateAbbr(),
            'billing_postal_code' => fake()->postcode(),
            'billing_country' => fake()->country(),
            'payment_method' => null,
            'payment_intent_id' => null,
            'transaction_id' => null,
            'paid_at' => null,
            'notes' => null,
            'metadata' => [],
        ];
    }

    /**
     * Indicate that the order is completed.
     */
    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'completed',
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_' . fake()->bothify('??########'),
            'transaction_id' => 'ch_' . fake()->bothify('??########'),
            'paid_at' => now(),
        ]);
    }

    /**
     * Indicate that the order is processing.
     */
    public function processing(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'processing',
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_' . fake()->bothify('??########'),
            'transaction_id' => 'ch_' . fake()->bothify('??########'),
            'paid_at' => now(),
        ]);
    }

    /**
     * Indicate that the order has failed.
     */
    public function failed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'failed',
        ]);
    }

    /**
     * Indicate that the order is refunded.
     */
    public function refunded(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'refunded',
            'payment_method' => 'stripe',
            'payment_intent_id' => 'pi_' . fake()->bothify('??########'),
            'transaction_id' => 'ch_' . fake()->bothify('??########'),
            'paid_at' => now()->subDays(7),
        ]);
    }
}
