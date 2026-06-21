<?php

namespace Database\Factories;

use App\Modules\PaymentNode\Models\NodePayment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Modules\PaymentNode\Models\NodePayment>
 */
class NodePaymentFactory extends Factory
{
    protected $model = NodePayment::class;

    public function definition(): array
    {
        return [
            'hub_order_id' => fake()->randomNumber(4),
            'session_id' => null,
            'gateway' => 'stripe',
            'amount' => fake()->randomFloat(2, 5, 500),
            'currency' => 'USD',
            'product_title' => fake()->sentence(3),
            'product_id' => null,
            'customer_email' => fake()->safeEmail(),
            'customer_name' => fake()->name(),
            'return_url' => fake()->url(),
            'cancel_url' => fake()->url(),
            'webhook_url' => 'https://devpay.co/api/v1/sync-tracking',
            'status' => 'pending',
            'payment_id' => null,
            'transaction_id' => null,
            'paid_at' => null,
            'metadata' => null,
            'hub_payload' => null,
        ];
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'completed',
            'payment_id' => 'pi_' . fake()->bothify('??########'),
            'transaction_id' => 'ch_' . fake()->bothify('??########'),
            'paid_at' => now(),
        ]);
    }

    public function failed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'failed',
        ]);
    }

    public function refunded(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'refunded',
            'payment_id' => 'pi_' . fake()->bothify('??########'),
            'transaction_id' => 'ch_' . fake()->bothify('??########'),
            'paid_at' => now()->subDays(7),
        ]);
    }
}
