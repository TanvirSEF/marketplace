<?php

namespace Tests\Unit\Models;

use App\Modules\Vendor\Models\SellerTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Requirement: MoR-R2 — SellerTransaction must support clearing period logic.
 * A transaction with clears_at in the future is not cleared.
 * A transaction with clears_at in the past is cleared.
 * A transaction with null clears_at is immediately cleared.
 */
class SellerTransactionClearingTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @test
     * MoR-R2: Transaction with clears_at in the past is cleared.
     */
    public function it_is_cleared_when_clears_at_is_in_past(): void
    {
        $tx = SellerTransaction::factory()->make([
            'clears_at' => now()->subDays(1),
        ]);

        $this->assertTrue($tx->isCleared());
    }

    /**
     * @test
     * MoR-R2: Transaction with clears_at in the future is not cleared.
     */
    public function it_is_not_cleared_when_clears_at_is_in_future(): void
    {
        $tx = SellerTransaction::factory()->make([
            'clears_at' => now()->addDays(10),
        ]);

        $this->assertFalse($tx->isCleared());
    }

    /**
     * @test
     * MoR-R2: Transaction with null clears_at is immediately cleared.
     */
    public function it_is_cleared_when_clears_at_is_null(): void
    {
        $tx = SellerTransaction::factory()->make([
            'clears_at' => null,
        ]);

        $this->assertTrue($tx->isCleared());
    }

    /**
     * @test
     * MoR-R2: scopeCleared returns only past/null clears_at.
     */
    public function scope_cleared_returns_cleared_transactions(): void
    {
        $sellerId = 1;

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'clears_at' => now()->subDays(1),
        ]);

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'clears_at' => null,
        ]);

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'clears_at' => now()->addDays(10),
        ]);

        $clearedCount = SellerTransaction::forSeller($sellerId)->cleared()->count();
        $this->assertEquals(2, $clearedCount);
    }

    /**
     * @test
     * MoR-R2: scopeInClearing returns only future clears_at.
     */
    public function scope_in_clearing_returns_pending_clear_transactions(): void
    {
        $sellerId = 1;

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'clears_at' => now()->addDays(5),
        ]);

        SellerTransaction::factory()->create([
            'seller_id' => $sellerId,
            'type' => 'sale',
            'clears_at' => now()->subDays(1),
        ]);

        $inClearingCount = SellerTransaction::forSeller($sellerId)->inClearing()->count();
        $this->assertEquals(1, $inClearingCount);
    }

    /**
     * @test
     * MoR-R3: isCredit returns true for sale and adjustment types.
     */
    public function is_credit_returns_true_for_sale_and_adjustment(): void
    {
        $sale = SellerTransaction::factory()->make(['type' => 'sale']);
        $adjustment = SellerTransaction::factory()->make(['type' => 'adjustment']);

        $this->assertTrue($sale->isCredit());
        $this->assertTrue($adjustment->isCredit());
    }

    /**
     * @test
     * MoR-R3: isDebit returns true for refund and payout types.
     */
    public function is_debit_returns_true_for_refund_and_payout(): void
    {
        $refund = SellerTransaction::factory()->make(['type' => 'refund']);
        $payout = SellerTransaction::factory()->make(['type' => 'payout']);

        $this->assertTrue($refund->isDebit());
        $this->assertTrue($payout->isDebit());
    }
}
