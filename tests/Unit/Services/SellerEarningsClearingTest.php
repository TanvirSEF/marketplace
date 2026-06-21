<?php

namespace Tests\Unit\Services;

use App\Modules\Vendor\Contracts\SellerPaymentRepositoryInterface;
use App\Modules\Vendor\Models\PayoutRecord;
use App\Modules\Vendor\Models\SellerTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Requirement: MoR-R2 — Seller earnings are not withdrawable until the
 * clearing period (default 14 days) has elapsed. getAvailableEarnings
 * must only count sale transactions whose created_at is older than
 * clearing_days days ago.
 *
 * Requirement: MoR-R3 — Refund transactions reduce available earnings.
 */
class SellerEarningsClearingTest extends TestCase
{
    use RefreshDatabase;

    private SellerPaymentRepositoryInterface $repository;

    protected function setUp(): void
    {
        parent::setUp();
        $this->repository = app(SellerPaymentRepositoryInterface::class);
    }

    /**
     * @test
     * MoR-R2: Sale within clearing period is excluded from available earnings.
     */
    public function recent_sales_are_excluded_from_available_earnings(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);
        $sellerId = 1;

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'amount' => 100.00,
            'status' => 'completed',
            'created_at' => now()->subDays(2),
            'clears_at' => now()->addDays(12),
        ]);

        $available = $this->repository->getAvailableEarnings($sellerId);

        $this->assertEquals(0.00, $available);
    }

    /**
     * @test
     * MoR-R2: Sale older than clearing period is included in available earnings.
     */
    public function old_sales_are_included_in_available_earnings(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);
        $sellerId = 1;

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'amount' => 100.00,
            'status' => 'completed',
            'created_at' => now()->subDays(20),
            'clears_at' => now()->subDays(6),
        ]);

        $available = $this->repository->getAvailableEarnings($sellerId);

        $this->assertEquals(100.00, $available);
    }

    /**
     * @test
     * MoR-R2: Mixed old and new sales — only old ones count.
     */
    public function available_earnings_only_counts_cleared_sales(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);
        $sellerId = 1;

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'amount' => 200.00,
            'status' => 'completed',
            'created_at' => now()->subDays(20),
        ]);

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'amount' => 150.00,
            'status' => 'completed',
            'created_at' => now()->subDays(5),
        ]);

        $available = $this->repository->getAvailableEarnings($sellerId);

        $this->assertEquals(200.00, $available);
    }

    /**
     * @test
     * MoR-R3: Refund reduces available earnings.
     */
    public function refund_reduces_available_earnings(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);
        $sellerId = 1;

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'amount' => 200.00,
            'status' => 'completed',
            'created_at' => now()->subDays(20),
        ]);

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'refund',
            'amount' => 50.00,
            'status' => 'completed',
            'created_at' => now()->subDays(10),
        ]);

        $available = $this->repository->getAvailableEarnings($sellerId);

        $this->assertEquals(150.00, $available);
    }

    /**
     * @test
     * MoR-R2: Pending payouts reduce available earnings.
     */
    public function pending_payouts_reduce_available_earnings(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);
        $sellerId = 1;

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'amount' => 300.00,
            'status' => 'completed',
            'created_at' => now()->subDays(20),
        ]);

        PayoutRecord::factory()->create([
            'seller_id' => $sellerId,
            'amount' => 100.00,
            'status' => 'pending',
        ]);

        $available = $this->repository->getAvailableEarnings($sellerId);

        $this->assertEquals(200.00, $available);
    }

    /**
     * @test
     * MoR-R2: Available earnings never go below zero.
     */
    public function available_earnings_never_goes_below_zero(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);
        $sellerId = 1;

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'refund',
            'amount' => 500.00,
            'status' => 'completed',
            'created_at' => now()->subDays(5),
        ]);

        $available = $this->repository->getAvailableEarnings($sellerId);

        $this->assertEquals(0.00, $available);
    }

    /**
     * @test
     * MoR-R2: getClearingEarnings returns only sales within clearing window.
     */
    public function clearing_earnings_returns_only_recent_sales(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);
        $sellerId = 1;

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'amount' => 100.00,
            'status' => 'completed',
            'created_at' => now()->subDays(5),
        ]);

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'amount' => 200.00,
            'status' => 'completed',
            'created_at' => now()->subDays(20),
        ]);

        $clearing = $this->repository->getClearingEarnings($sellerId);

        $this->assertEquals(100.00, $clearing);
    }

    /**
     * @test
     * MoR-R2: getPayoutSummary includes all expected keys.
     */
    public function payout_summary_includes_clearing_data(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);
        $sellerId = 1;

        $summary = $this->repository->getPayoutSummary($sellerId);

        $this->assertArrayHasKey('total_earnings', $summary);
        $this->assertArrayHasKey('available_earnings', $summary);
        $this->assertArrayHasKey('pending_earnings', $summary);
        $this->assertArrayHasKey('clearing_earnings', $summary);
        $this->assertArrayHasKey('total_payouts', $summary);
        $this->assertArrayHasKey('clearing_days', $summary);
        $this->assertEquals(14, $summary['clearing_days']);
    }

    /**
     * @test
     * MoR-R2: Different sellers' transactions are isolated.
     */
    public function seller_earnings_are_isolated_per_seller(): void
    {
        config(['marketplace.payout.clearing_days' => 14]);

        SellerTransaction::factory()->create([
            'seller_id' => 1,
            'type' => 'sale',
            'amount' => 500.00,
            'status' => 'completed',
            'created_at' => now()->subDays(20),
        ]);

        SellerTransaction::factory()->create([
            'seller_id' => 2,
            'type' => 'sale',
            'amount' => 200.00,
            'status' => 'completed',
            'created_at' => now()->subDays(20),
        ]);

        $this->assertEquals(500.00, $this->repository->getAvailableEarnings(1));
        $this->assertEquals(200.00, $this->repository->getAvailableEarnings(2));
    }
}
