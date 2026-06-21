<?php

namespace Tests\Feature\Admin;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\PayoutRecord;
use App\Modules\Vendor\Models\SellerProfile;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PayoutManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed roles and permissions
        $this->seed(RolesAndPermissionsSeeder::class);

        // Create admin user
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $this->actingAs($admin);
    }

    /** @test */
    public function can_view_payouts_dashboard(): void
    {
        // Arrange
        PayoutRecord::factory()->count(5)->pending()->create();

        // Act
        $response = $this->get('/admin/payouts');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('payouts')
            ->has('statistics')
        );
    }

    /** @test */
    public function can_view_pending_payouts(): void
    {
        // Arrange
        PayoutRecord::factory()->count(3)->pending()->create();
        PayoutRecord::factory()->count(2)->processing()->create();

        // Act
        $response = $this->get('/admin/payouts/pending');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('payouts')
            ->has('payouts.data', 3)
        );
    }

    /** @test */
    public function can_view_processing_payouts(): void
    {
        // Arrange
        PayoutRecord::factory()->count(4)->processing()->create();
        PayoutRecord::factory()->count(2)->pending()->create();

        // Act
        $response = $this->get('/admin/payouts?status=processing');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('payouts')
            ->has('payouts.data', 4)
        );
    }

    /** @test */
    public function can_view_completed_payouts(): void
    {
        // Arrange
        PayoutRecord::factory()->count(6)->completed()->create();
        PayoutRecord::factory()->count(2)->pending()->create();

        // Act
        $response = $this->get('/admin/payouts?status=completed');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('payouts')
            ->has('payouts.data', 6)
        );
    }

    /** @test */
    public function can_view_failed_payouts(): void
    {
        // Arrange
        PayoutRecord::factory()->count(2)->failed()->create();
        PayoutRecord::factory()->count(3)->pending()->create();

        // Act
        $response = $this->get('/admin/payouts?status=failed');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('payouts')
            ->has('payouts.data', 2)
        );
    }

    /** @test */
    public function can_create_new_payout(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->postJson('/api/admin/payouts', [
            'seller_id' => $seller->id,
            'amount' => 250.50,
            'notes' => 'Manual payout adjustment',
        ]);

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'message' => 'Payout created successfully.',
        ]);

        $this->assertDatabaseHas('payout_records', [
            'seller_id' => $seller->id,
            'amount' => 250.50,
            'status' => 'pending',
        ]);
    }

    /** @test */
    public function can_mark_payout_as_processing(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $payout = PayoutRecord::factory()->pending()->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/payouts/{$payout->id}/process");

        // Assert
        $response->assertOk();
        $payout->refresh();
        $this->assertEquals('processing', $payout->status);
        $this->assertNotNull($payout->processed_at);
    }

    /** @test */
    public function can_complete_payout(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $payout = PayoutRecord::factory()->processing()->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/payouts/{$payout->id}/complete", [
            'transaction_reference' => 'TXN-123456789',
        ]);

        // Assert
        $response->assertOk();
        $payout->refresh();
        $this->assertEquals('completed', $payout->status);
        $this->assertEquals('TXN-123456789', $payout->transaction_reference);
    }

    /** @test */
    public function can_fail_payout(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $payout = PayoutRecord::factory()->processing()->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/payouts/{$payout->id}/fail", [
            'reason' => 'Bank account verification failed.',
        ]);

        // Assert
        $response->assertOk();
        $payout->refresh();
        $this->assertEquals('failed', $payout->status);
        $this->assertEquals('Bank account verification failed.', $payout->failure_reason);
    }

    /** @test */
    public function payout_creation_requires_seller_id(): void
    {
        // Act
        $response = $this->postJson('/api/admin/payouts', [
            'amount' => 100.00,
        ]);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['seller_id']);
    }

    /** @test */
    public function payout_creation_requires_valid_seller(): void
    {
        // Act
        $response = $this->postJson('/api/admin/payouts', [
            'seller_id' => 99999,
            'amount' => 100.00,
        ]);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['seller_id']);
    }

    /** @test */
    public function payout_creation_requires_amount(): void
    {
        // Arrange
        $seller = User::factory()->create();

        // Act
        $response = $this->postJson('/api/admin/payouts', [
            'seller_id' => $seller->id,
        ]);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['amount']);
    }

    /** @test */
    public function payout_amount_must_be_positive(): void
    {
        // Arrange
        $seller = User::factory()->create();

        // Act
        $response = $this->postJson('/api/admin/payouts', [
            'seller_id' => $seller->id,
            'amount' => -10.00,
        ]);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['amount']);
    }

    /** @test */
    public function payout_amount_must_be_minimum_001(): void
    {
        // Arrange
        $seller = User::factory()->create();

        // Act
        $response = $this->postJson('/api/admin/payouts', [
            'seller_id' => $seller->id,
            'amount' => 0.00,
        ]);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['amount']);
    }

    /** @test */
    public function payout_completion_requires_transaction_reference(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $payout = PayoutRecord::factory()->processing()->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/payouts/{$payout->id}/complete", []);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['transaction_reference']);
    }

    /** @test */
    public function payout_failure_requires_reason(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $payout = PayoutRecord::factory()->processing()->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/payouts/{$payout->id}/fail", []);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['reason']);
    }

    /** @test */
    public function can_get_payout_statistics(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        PayoutRecord::factory()->count(3)->pending()->create(['seller_id' => $seller->id, 'amount' => 100]);
        PayoutRecord::factory()->count(2)->processing()->create(['seller_id' => $seller->id, 'amount' => 200]);
        PayoutRecord::factory()->count(5)->completed()->create(['seller_id' => $seller->id, 'amount' => 150]);
        PayoutRecord::factory()->count(1)->failed()->create(['seller_id' => $seller->id, 'amount' => 50]);

        // Act
        $response = $this->getJson('/api/admin/payouts/statistics');

        // Assert
        $response->assertOk();
        $response->assertJson([
            'statistics' => [
                'pending_count' => 3,
                'pending_amount' => 300.00,
                'processing_count' => 2,
                'processing_amount' => 400.00,
                'completed_count' => 5,
                'completed_amount' => 750.00,
                'failed_count' => 1,
                'failed_amount' => 50.00,
                'total_count' => 11,
                'total_amount' => 1500.00,
            ],
        ]);
    }

    /** @test */
    public function payout_management_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->get('/admin/payouts');

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function creating_payout_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();
        $seller = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->postJson('/api/admin/payouts', [
            'seller_id' => $seller->id,
            'amount' => 100.00,
        ]);

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function processing_payout_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $payout = PayoutRecord::factory()->pending()->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->actingAs($user)->patchJson("/api/admin/payouts/{$payout->id}/process");

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function completing_payout_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $payout = PayoutRecord::factory()->processing()->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->actingAs($user)->patchJson("/api/admin/payouts/{$payout->id}/complete", [
            'transaction_reference' => 'TXN-123',
        ]);

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function failing_payout_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $payout = PayoutRecord::factory()->processing()->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->actingAs($user)->patchJson("/api/admin/payouts/{$payout->id}/fail", [
            'reason' => 'Test reason.',
        ]);

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function getting_statistics_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->getJson('/api/admin/payouts/statistics');

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function payouts_list_includes_seller_data(): void
    {
        // Arrange
        $seller = User::factory()->create(['name' => 'Test Seller', 'email' => 'seller@example.com']);
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        PayoutRecord::factory()->pending()->create(['seller_id' => $seller->id, 'amount' => 500.00]);

        // Act
        $response = $this->get('/admin/payouts');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('payouts')
            ->where('payouts.data.0.user.name', 'Test Seller')
            ->where('payouts.data.0.user.email', 'seller@example.com')
        );
    }

    /** @test */
    public function can_filter_payouts_by_status(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        PayoutRecord::factory()->count(5)->pending()->create(['seller_id' => $seller->id]);
        PayoutRecord::factory()->count(3)->completed()->create(['seller_id' => $seller->id]);

        // Act
        $response = $this->get('/admin/payouts?status=pending');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('payouts')
            ->has('payouts.data', 5)
        );
    }

    /** @test */
    public function payout_notes_are_optional(): void
    {
        // Arrange
        $seller = User::factory()->create();

        // Act
        $response = $this->postJson('/api/admin/payouts', [
            'seller_id' => $seller->id,
            'amount' => 100.00,
        ]);

        // Assert
        $response->assertOk();
        $this->assertDatabaseHas('payout_records', [
            'seller_id' => $seller->id,
            'amount' => 100.00,
        ]);
    }

    /** @test */
    public function payout_notes_are_stored(): void
    {
        // Arrange
        $seller = User::factory()->create();

        // Act
        $response = $this->postJson('/api/admin/payouts', [
            'seller_id' => $seller->id,
            'amount' => 100.00,
            'notes' => 'Special bonus for high performance',
        ]);

        // Assert
        $response->assertOk();
        $this->assertDatabaseHas('payout_records', [
            'seller_id' => $seller->id,
            'amount' => 100.00,
            'notes' => 'Special bonus for high performance',
        ]);
    }

    /** @test */
    public function viewing_payouts_requires_authentication(): void
    {
        // Act - create a new test case instance without authentication
        $this->app['auth']->guard('web')->logout();
        $response = $this->get('/admin/payouts');

        // Assert - web routes redirect to login
        $response->assertRedirect('/login');
    }

    /** @test */
    public function creating_payout_requires_authentication(): void
    {
        // Arrange
        $seller = User::factory()->create();

        // Act - logout first to test unauthenticated access
        $this->app['auth']->guard('web')->logout();
        $response = $this->postJson('/api/admin/payouts', [
            'seller_id' => $seller->id,
            'amount' => 100.00,
        ]);

        // Assert - JSON requests return 401 when not authenticated
        $response->assertUnauthorized();
    }

    /** @test */
    public function statistics_includes_all_payouts(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        PayoutRecord::factory()->count(10)->create(['seller_id' => $seller->id, 'amount' => 100]);

        // Act
        $response = $this->getJson('/api/admin/payouts/statistics');

        // Assert
        $response->assertOk();
        $response->assertJson([
            'statistics' => [
                'total_count' => 10,
                'total_amount' => 1000.00,
            ],
        ]);
    }
}
