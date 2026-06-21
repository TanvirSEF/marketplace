<?php

namespace Database\Seeders;

use Database\Seeders\Users\AdminUserSeeder;
use Database\Seeders\Users\BuyerUserSeeder;
use Database\Seeders\Users\SellerUserSeeder;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * The seeding process follows a specific order to ensure all
     * dependencies are satisfied:
     *
     * 1. Roles & Permissions - Required for all user types
     * 2. Admin Users - Required for approval references in other seeders
     * 3. Seller Users - Creates seller profiles with admin approvals
     * 4. Buyer Users - Independent of other user types
     * 5. Products - Requires seller users to exist
     * 6. Reviews - Requires products and users to exist
     * 7. Community Content - Blog posts, events, success stories
     */
    public function run(): void
    {
        $this->command->info('');
        $this->command->info('┌──────────────────────────────────────────────────────────┐');
        $this->command->info('│           Dev Marketplace Database Seeder            │');
        $this->command->info('└──────────────────────────────────────────────────────────┘');
        $this->command->info('');

        // Step 1: Seed roles and permissions first
        $this->command->info('[1/7] Seeding roles and permissions...');
        $this->call(RolesAndPermissionsSeeder::class);

        // Step 2: Seed admin users (required for approval references)
        $this->command->info('[2/7] Seeding admin users...');
        $this->call(AdminUserSeeder::class);

        // Step 3: Seed seller users with profiles
        $this->command->info('[3/7] Seeding seller users...');
        $this->call(SellerUserSeeder::class);

        // Step 4: Seed buyer users
        $this->command->info('[4/7] Seeding buyer users...');
        $this->call(BuyerUserSeeder::class);

        // Step 5: Seed products (requires sellers)
        $this->command->info('[5/7] Seeding products...');
        $this->call(ProductSeeder::class);

        // Step 6: Seed reviews (requires products and users)
        $this->command->info('[6/7] Seeding reviews...');
        $this->call(ReviewSeeder::class);

        // Step 7: Seed community content (blog, events, success stories)
        $this->command->info('[7/7] Seeding community content...');
        $this->call(CommunitySeeder::class);

        $this->outputSummary();
    }

    /**
     * Output a summary of the seeding process.
     */
    protected function outputSummary(): void
    {
        $this->command->info('');
        $this->command->info('┌──────────────────────────────────────────────────────────┐');
        $this->command->info('│              Database Seeding Complete!                 │');
        $this->command->info('└──────────────────────────────────────────────────────────┘');
        $this->command->info('');
        $this->command->info('┌─ User Accounts ──────────────────────────────────────────┐');
        $this->command->info('│                                                          │');
        $this->command->info('│  Admin Users:                                            │');
        $this->command->info('│    • firozanam.bd@gmail.com (Primary Admin)              │');
        $this->command->info('│    • admin@devmarketplace.test                        │');
        $this->command->info('│    • moderator@devmarketplace.test                    │');
        $this->command->info('│                                                          │');
        $this->command->info('│  Seller Users:                                           │');
        $this->command->info('│    • seller@example.com (Approved Seller)                │');
        $this->command->info('│    • pending-seller@devmarketplace.test               │');
        $this->command->info('│    • rejected-seller@devmarketplace.test              │');
        $this->command->info('│    • suspended-seller@devmarketplace.test             │');
        $this->command->info('│                                                          │');
        $this->command->info('│  Buyer Users:                                            │');
        $this->command->info('│    • buyer@example.com (Primary Buyer)                   │');
        $this->command->info('│    • test-buyer@devmarketplace.test                   │');
        $this->command->info('│    • + 5 random buyers                                   │');
        $this->command->info('│                                                          │');
        $this->command->info('├─ Community Content ──────────────────────────────────────┤');
        $this->command->info('│                                                          │');
        $this->command->info('│  Blog Posts: 8 (with 5 categories and 15 tags)           │');
        $this->command->info('│  Events: 6 (4 upcoming, 2 past)                          │');
        $this->command->info('│  Success Stories: 6                                      │');
        $this->command->info('│                                                          │');
        $this->command->info('├─ Default Passwords ──────────────────────────────────────┤');
        $this->command->info('│                                                          │');
        $this->command->info('│  Primary Admin: Proton@FA272432                          │');
        $this->command->info('│  All Others:    password                                 │');
        $this->command->info('│                                                          │');
        $this->command->info('└──────────────────────────────────────────────────────────┘');
        $this->command->info('');
    }
}
