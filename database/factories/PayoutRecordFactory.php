<?php

namespace Database\Factories;

use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\PayoutRecord;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

class PayoutRecordFactory extends Factory
{
    protected $model = PayoutRecord::class;

    public function definition(): array
    {
        return [
            'seller_id' => SellerProfile::factory(),
            'amount' => fake()->randomFloat(2, 10, 1000),
            'currency' => 'USD',
            'period_start' => fake()->dateTimeBetween('-30 days', '-15 days'),
            'period_end' => fake()->dateTimeBetween('-14 days', '-1 day'),
            'status' => 'pending',
            'notes' => fake()->optional()->sentence(),
            'processed_at' => null,
            'processed_by' => null,
            'transaction_reference' => null,
        ];
    }

    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'pending',
            'processed_at' => null,
            'processed_by' => null,
            'transaction_reference' => null,
        ]);
    }

    public function processing(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'processing',
            'processed_at' => null,
            'processed_by' => null,
            'transaction_reference' => null,
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'completed',
            'processed_at' => now(),
            'processed_by' => User::factory(),
            'transaction_reference' => 'TXN-' . fake()->uuid(),
        ]);
    }

    public function failed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'failed',
            'processed_at' => now(),
            'processed_by' => User::factory(),
            'notes' => fake()->sentence() . ' - Failed: ' . fake()->sentence(),
        ]);
    }
}
