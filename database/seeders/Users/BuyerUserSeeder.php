<?php

namespace Database\Seeders\Users;

use App\Modules\User\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class BuyerUserSeeder extends Seeder
{
    /**
     * Default buyer credentials for testing.
     */
    protected array $defaultBuyers = [
        [
            'name' => 'Jane Buyer',
            'email' => 'buyer@example.com',
            'password' => 'password',
            'bio' => 'Digital enthusiast and regular marketplace buyer.',
            'website' => 'https://janebuyer.example.com',
        ],
        [
            'name' => 'Test Buyer',
            'email' => 'test-buyer@devmarketplace.test',
            'password' => 'password',
            'bio' => 'Test account for buyer functionality testing.',
            'website' => null,
        ],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->createDefaultBuyers();

        $this->createRandomBuyers(5);

        $this->command->info('✓ Buyer users seeded successfully');
    }

    /**
     * Create the default buyer users.
     */
    protected function createDefaultBuyers(): void
    {
        foreach ($this->defaultBuyers as $buyerData) {
            $buyer = User::firstOrCreate(
                ['email' => $buyerData['email']],
                [
                    'name' => $buyerData['name'],
                    'password' => Hash::make($buyerData['password']),
                    'email_verified_at' => now(),
                    'status' => 'active',
                    'bio' => $buyerData['bio'] ?? null,
                    'website' => $buyerData['website'] ?? null,
                    'avatar_url' => $this->generateAvatarUrl($buyerData['name']),
                ]
            );

            $buyer->assignRole('buyer');
        }
    }

    /**
     * Create random buyer users using the factory.
     */
    protected function createRandomBuyers(int $count): void
    {
        User::factory()
            ->count($count)
            ->create([
                'status' => 'active',
            ])
            ->each(function (User $user) {
                $user->assignRole('buyer');
            });
    }

    /**
     * Generate an avatar URL using UI Avatars service.
     */
    protected function generateAvatarUrl(string $name): string
    {
        $encodedName = urlencode($name);
        
        return "https://ui-avatars.com/api/?name={$encodedName}&background=3b82f6&color=fff";
    }

    /**
     * Get the default buyer credentials for display.
     */
    public function getDefaultCredentials(): array
    {
        return $this->defaultBuyers;
    }
}
