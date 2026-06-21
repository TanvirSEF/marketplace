<?php

namespace Database\Seeders;

use App\Modules\Vendor\Models\PayoutRecord;
use App\Modules\Vendor\Models\SellerProfile;
use App\Modules\Vendor\Models\SellerTransaction;
use App\Modules\User\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SellerPaymentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get all approved sellers
        $sellers = SellerProfile::where('status', 'approved')->get();

        if ($sellers->isEmpty()) {
            $this->command->info('No approved sellers found. Creating test seller...');

            // Create a test seller if none exists
            $user = User::factory()->create([
                'name' => 'Test Seller',
                'email' => 'seller@test.com',
            ]);

            $seller = SellerProfile::create([
                'user_id' => $user->id,
                'display_name' => 'Test Store',
                'company_name' => 'Test Company LLC',
                'country' => 'US',
                'bio' => 'A test seller account for payment testing.',
                'status' => 'approved',
                'approved_at' => now(),
                'settings' => [
                    'payout' => [
                        'payout_method' => 'bank_transfer',
                        'payout_schedule' => 'manual',
                        'minimum_payout_amount' => 50,
                        'bank_account_name' => 'Test Account',
                        'bank_name' => 'Test Bank',
                        'bank_account_number' => '****1234',
                        'bank_routing_number' => '021000021',
                        'bank_country' => 'US',
                    ],
                ],
            ]);

            $sellers = collect([$seller]);
        }

        foreach ($sellers as $seller) {
            $this->command->info("Creating transactions for seller: {$seller->display_name}");

            // Create sales transactions for the past 90 days
            $this->createSalesTransactions($seller);

            // Create some refunds
            $this->createRefundTransactions($seller);

            // Create pending and completed payouts
            $this->createPayouts($seller);

            // Update seller's payout settings if not set
            $this->updateSellerSettings($seller);
        }

        $this->command->info('Seller payment data seeded successfully!');
    }

    /**
     * Create sales transactions.
     */
    private function createSalesTransactions(SellerProfile $seller): void
    {
        $transactionCount = rand(20, 50);

        for ($i = 0; $i < $transactionCount; $i++) {
            $daysAgo = rand(1, 90);
            $createdAt = now()->subDays($daysAgo)->addHours(rand(0, 23))->addMinutes(rand(0, 59));

            // Random sale amount between $5 and $200
            $amount = rand(500, 20000); // in cents

            SellerTransaction::create([
                'seller_id' => $seller->user_id,
                'type' => SellerTransaction::TYPE_SALE,
                'amount' => $amount,
                'currency' => 'USD',
                'status' => SellerTransaction::STATUS_COMPLETED,
                'description' => $this->getRandomSaleDescription(),
                'reference_type' => 'App\\Modules\\Order\\Models\\OrderItem',
                'reference_id' => rand(1, 1000),
                'processed_at' => $createdAt,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);
        }
    }

    /**
     * Create refund transactions.
     */
    private function createRefundTransactions(SellerProfile $seller): void
    {
        $refundCount = rand(1, 5);

        for ($i = 0; $i < $refundCount; $i++) {
            $daysAgo = rand(1, 60);
            $createdAt = now()->subDays($daysAgo)->addHours(rand(0, 23));

            // Random refund amount between $5 and $50
            $amount = rand(500, 5000); // in cents

            SellerTransaction::create([
                'seller_id' => $seller->user_id,
                'type' => SellerTransaction::TYPE_REFUND,
                'amount' => $amount,
                'currency' => 'USD',
                'status' => SellerTransaction::STATUS_COMPLETED,
                'description' => 'Order refund - customer request',
                'reference_type' => 'App\\Modules\\Order\\Models\\OrderItem',
                'reference_id' => rand(1, 1000),
                'processed_at' => $createdAt,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);
        }
    }

    /**
     * Create payouts.
     */
    private function createPayouts(SellerProfile $seller): void
    {
        // Create 2-5 completed payouts
        $completedPayouts = rand(2, 5);

        for ($i = 0; $i < $completedPayouts; $i++) {
            $daysAgo = rand(7, 60);
            $createdAt = now()->subDays($daysAgo);
            $processedAt = $createdAt->copy()->addDays(rand(1, 3));

            // Random payout amount between $50 and $500
            $amount = rand(5000, 50000); // in cents

            $payout = PayoutRecord::create([
                'seller_id' => $seller->user_id,
                'amount' => $amount,
                'currency' => 'USD',
                'period_start' => $createdAt->copy()->subDays(30)->startOfDay(),
                'period_end' => $createdAt->endOfDay(),
                'status' => 'completed',
                'transaction_reference' => 'TXN-' . strtoupper(bin2hex(random_bytes(8))),
                'processed_at' => $processedAt,
                'created_at' => $createdAt,
                'updated_at' => $processedAt,
            ]);

            // Create corresponding transaction
            SellerTransaction::create([
                'seller_id' => $seller->user_id,
                'type' => SellerTransaction::TYPE_PAYOUT,
                'amount' => $amount,
                'currency' => 'USD',
                'status' => SellerTransaction::STATUS_COMPLETED,
                'description' => 'Payout to bank account',
                'reference_type' => PayoutRecord::class,
                'reference_id' => $payout->id,
                'payout_id' => $payout->id,
                'processed_at' => $processedAt,
                'created_at' => $createdAt,
                'updated_at' => $processedAt,
            ]);
        }

        // Create 1 pending payout
        $pendingAmount = rand(5000, 20000); // in cents

        $pendingPayout = PayoutRecord::create([
            'seller_id' => $seller->user_id,
            'amount' => $pendingAmount,
            'currency' => 'USD',
            'period_start' => now()->subDays(30)->startOfDay(),
            'period_end' => now()->endOfDay(),
            'status' => 'pending',
            'notes' => 'Pending withdrawal request',
            'created_at' => now()->subDays(1),
            'updated_at' => now()->subDays(1),
        ]);

        // Create corresponding pending transaction
        SellerTransaction::create([
            'seller_id' => $seller->user_id,
            'type' => SellerTransaction::TYPE_PAYOUT,
            'amount' => $pendingAmount,
            'currency' => 'USD',
            'status' => SellerTransaction::STATUS_PENDING,
            'description' => 'Pending withdrawal request',
            'reference_type' => PayoutRecord::class,
            'reference_id' => $pendingPayout->id,
            'payout_id' => $pendingPayout->id,
            'created_at' => now()->subDays(1),
            'updated_at' => now()->subDays(1),
        ]);
    }

    /**
     * Update seller payout settings.
     */
    private function updateSellerSettings(SellerProfile $seller): void
    {
        if (empty($seller->settings)) {
            $seller->settings = [
                'payout' => [
                    'payout_method' => 'bank_transfer',
                    'payout_schedule' => 'manual',
                    'minimum_payout_amount' => 50,
                    'bank_account_name' => $seller->display_name,
                    'bank_name' => 'Demo Bank',
                    'bank_account_number' => '****' . rand(1000, 9999),
                    'bank_routing_number' => '021000021',
                    'bank_country' => $seller->country ?? 'US',
                ],
            ];
            $seller->save();
        }
    }

    /**
     * Get a random sale description.
     */
    private function getRandomSaleDescription(): string
    {
        $descriptions = [
            'Sale of Premium WordPress Theme',
            'Sale of React UI Kit',
            'Sale of Laravel Admin Template',
            'Sale of Digital Marketing eBook',
            'Sale of JavaScript Course',
            'Sale of Figma Design System',
            'Sale of Icon Pack',
            'Sale of Stock Photos Bundle',
            'Sale of SaaS Starter Kit',
            'Sale of Mobile App Template',
            'Sale of Email Templates',
            'Sale of Dashboard Components',
        ];

        return $descriptions[array_rand($descriptions)];
    }
}
