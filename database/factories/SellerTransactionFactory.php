<?php

namespace Database\Factories;

use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerTransaction;
use Illuminate\Database\Eloquent\Factories\Factory;

class SellerTransactionFactory extends Factory
{
    protected $model = SellerTransaction::class;

    public function definition(): array
    {
        return [
            'seller_id' => User::factory(),
            'type' => 'sale',
            'amount' => fake()->randomFloat(2, 10, 500),
            'currency' => 'USD',
            'status' => 'completed',
            'description' => fake()->sentence(),
            'reference_type' => null,
            'reference_id' => null,
            'order_item_id' => null,
            'payout_id' => null,
            'processed_at' => now(),
            'clears_at' => now()->addDays(config('marketplace.payout.clearing_days', 14)),
            'metadata' => null,
        ];
    }

    public function sale(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'sale',
            'clears_at' => now()->addDays(config('marketplace.payout.clearing_days', 14)),
        ]);
    }

    public function refund(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'refund',
            'clears_at' => null,
        ]);
    }

    public function payout(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'payout',
            'clears_at' => null,
        ]);
    }

    public function cleared(): static
    {
        return $this->state(fn (array $attributes) => [
            'clears_at' => now()->subDays(1),
        ]);
    }

    public function inClearing(): static
    {
        return $this->state(fn (array $attributes) => [
            'clears_at' => now()->addDays(7),
        ]);
    }

    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'pending',
            'processed_at' => null,
        ]);
    }
}
