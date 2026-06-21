<?php

namespace Database\Seeders\Users;

use App\Modules\User\Models\User;
use Illuminate\Database\Seeder;

abstract class BaseUserSeeder extends Seeder
{
    /**
     * The role to assign to created users.
     */
    protected string $role = '';

    /**
     * Generate an avatar URL using UI Avatars service.
     */
    protected function generateAvatarUrl(string $name, string $background = '3b82f6'): string
    {
        $encodedName = urlencode($name);
        
        return "https://ui-avatars.com/api/?name={$encodedName}&background={$background}&color=fff";
    }

    /**
     * Get an existing user by email or create a new one.
     */
    protected function findOrCreateUser(array $attributes, ?string $role = null): User
    {
        $user = User::firstOrCreate(
            ['email' => $attributes['email']],
            $attributes
        );

        if ($role) {
            $user->assignRole($role);
        } elseif ($this->role) {
            $user->assignRole($this->role);
        }

        return $user;
    }

    /**
     * Get an admin user for approval operations.
     */
    protected function getAdminUser(): ?User
    {
        return User::whereHas('roles', function ($query) {
            $query->where('name', 'admin');
        })->first();
    }

    /**
     * Output seeding summary to console.
     */
    protected function outputSummary(string $role, int $count): void
    {
        $this->command->info("✓ {$count} {$role} user(s) seeded successfully");
    }
}
