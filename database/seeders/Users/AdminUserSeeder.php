<?php

namespace Database\Seeders\Users;

use App\Modules\User\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Default admin credentials.
     */
    protected array $adminCredentials = [
        'name' => 'Firoz Anam',
        'email' => 'firozanam.bd@gmail.com',
        'password' => 'Proton@FA272432',
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = $this->createPrimaryAdmin();

        $this->createAdditionalAdmins($admin);

        $this->command->info('✓ Admin users seeded successfully');
    }

    /**
     * Create the primary admin user.
     */
    protected function createPrimaryAdmin(): User
    {
        $admin = User::firstOrCreate(
            ['email' => $this->adminCredentials['email']],
            [
                'name' => $this->adminCredentials['name'],
                'password' => Hash::make($this->adminCredentials['password']),
                'email_verified_at' => now(),
                'status' => 'active',
                'avatar_url' => $this->generateAvatarUrl($this->adminCredentials['name']),
            ]
        );

        $admin->assignRole('admin');

        return $admin;
    }

    /**
     * Create additional admin users for testing.
     */
    protected function createAdditionalAdmins(User $primaryAdmin): void
    {
        $additionalAdmins = [
            [
                'name' => 'System Administrator',
                'email' => 'admin@devmarketplace.test',
                'bio' => 'System administrator with full access to all administrative functions.',
            ],
            [
                'name' => 'Content Moderator',
                'email' => 'moderator@devmarketplace.test',
                'bio' => 'Responsible for content moderation and user management.',
            ],
        ];

        foreach ($additionalAdmins as $adminData) {
            $admin = User::firstOrCreate(
                ['email' => $adminData['email']],
                [
                    'name' => $adminData['name'],
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                    'status' => 'active',
                    'bio' => $adminData['bio'] ?? null,
                    'avatar_url' => $this->generateAvatarUrl($adminData['name']),
                ]
            );

            $admin->assignRole('admin');
        }
    }

    /**
     * Generate an avatar URL using UI Avatars service.
     */
    protected function generateAvatarUrl(string $name): string
    {
        $encodedName = urlencode($name);
        
        return "https://ui-avatars.com/api/?name={$encodedName}&background=dc2626&color=fff";
    }

    /**
     * Get the primary admin credentials for display.
     */
    public function getCredentials(): array
    {
        return $this->adminCredentials;
    }
}
