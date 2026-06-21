<?php

namespace Tests\Feature\Admin;

use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerProfile;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SellerApprovalTest extends TestCase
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
    public function can_view_all_sellers_list(): void
    {
        // Arrange
        SellerProfile::factory()->count(5)->approved()->create();

        // Act
        $response = $this->get('/admin/sellers');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('sellers')
            ->has('sellers.data', 5)
        );
    }

    /** @test */
    public function can_view_pending_seller_applications(): void
    {
        // Arrange
        SellerProfile::factory()->count(3)->pending()->create();
        SellerProfile::factory()->count(2)->approved()->create();

        // Act
        $response = $this->get('/admin/sellers/pending');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('applications')
            ->has('applications.data', 3)
        );
    }

    /** @test */
    public function can_approve_pending_seller_application(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->pending()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/approve");

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'message' => 'Seller application approved successfully.',
            'data' => [
                'profile_id' => $profile->id,
                'status' => 'approved',
            ],
        ]);

        $this->assertDatabaseHas('seller_profiles', [
            'id' => $profile->id,
            'status' => 'approved',
        ]);
    }

    /** @test */
    public function approval_sets_approved_by_and_approved_at(): void
    {
        // Arrange
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->pending()->create(['user_id' => $seller->id]);

        // Act
        $this->actingAs($admin)->patchJson("/api/admin/sellers/{$profile->id}/approve");

        // Assert
        $profile->refresh();
        $this->assertEquals($admin->id, $profile->approved_by);
        $this->assertNotNull($profile->approved_at);
    }

    /** @test */
    public function can_reject_pending_seller_application(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->pending()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/reject", [
            'reason' => 'Incomplete documentation provided.',
        ]);

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'message' => 'Seller application rejected.',
            'data' => [
                'profile_id' => $profile->id,
                'status' => 'rejected',
                'reason' => 'Incomplete documentation provided.',
            ],
        ]);

        $this->assertDatabaseHas('seller_profiles', [
            'id' => $profile->id,
            'status' => 'rejected',
            'rejection_reason' => 'Incomplete documentation provided.',
        ]);
    }

    /** @test */
    public function rejection_requires_reason(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->pending()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/reject", []);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['reason']);
    }

    /** @test */
    public function can_suspend_approved_seller(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/suspend", [
            'reason' => 'Violating marketplace terms and conditions.',
        ]);

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'message' => 'Seller has been suspended.',
            'data' => [
                'profile_id' => $profile->id,
                'status' => 'suspended',
            ],
        ]);

        $this->assertDatabaseHas('seller_profiles', [
            'id' => $profile->id,
            'status' => 'suspended',
            'suspension_reason' => 'Violating marketplace terms and conditions.',
        ]);
    }

    /** @test */
    public function suspension_requires_reason(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/suspend", []);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['reason']);
    }

    /** @test */
    public function suspension_reason_must_be_minimum_10_characters(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/suspend", [
            'reason' => 'Short',
        ]);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['reason']);
    }

    /** @test */
    public function cannot_approve_already_approved_seller(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/approve");

        // Assert
        $response->assertStatus(422);
        $response->assertJson([
            'success' => false,
        ]);
    }

    /** @test */
    public function cannot_reject_non_pending_seller(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/reject", [
            'reason' => 'Test reason.',
        ]);

        // Assert
        $response->assertStatus(422);
        $response->assertJson([
            'success' => false,
        ]);
    }

    /** @test */
    public function seller_approval_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->pending()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->actingAs($user)->patchJson("/api/admin/sellers/{$profile->id}/approve");

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function seller_rejection_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->pending()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->actingAs($user)->patchJson("/api/admin/sellers/{$profile->id}/reject", [
            'reason' => 'Test rejection reason.',
        ]);

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function seller_suspension_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->actingAs($user)->patchJson("/api/admin/sellers/{$profile->id}/suspend", [
            'reason' => 'Test suspension reason with enough characters.',
        ]);

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function viewing_sellers_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->get('/admin/sellers');

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function viewing_pending_sellers_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->get('/admin/sellers/pending');

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function sellers_list_includes_user_data(): void
    {
        // Arrange
        $seller = User::factory()->create(['name' => 'John Doe', 'email' => 'john@example.com']);
        SellerProfile::factory()->approved()->create([
            'user_id' => $seller->id,
            'display_name' => 'John Store',
        ]);

        // Act
        $response = $this->get('/admin/sellers');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('sellers')
            ->where('sellers.data.0.user.name', 'John Doe')
            ->where('sellers.data.0.user.email', 'john@example.com')
            ->where('sellers.data.0.display_name', 'John Store')
        );
    }

    /** @test */
    public function pending_applications_list_shows_only_pending(): void
    {
        // Arrange
        SellerProfile::factory()->count(2)->pending()->create();
        SellerProfile::factory()->count(3)->approved()->create();
        SellerProfile::factory()->count(1)->rejected()->create();

        // Act
        $response = $this->get('/admin/sellers/pending');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('applications')
            ->has('applications.data', 2)
        );
    }

    /** @test */
    public function approved_seller_can_be_suspended(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/suspend", [
            'reason' => 'Policy violation detected.',
        ]);

        // Assert
        $response->assertOk();
        $profile->refresh();
        $this->assertEquals('suspended', $profile->status);
    }

    /** @test */
    public function suspended_seller_can_be_reactivated(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->suspended()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/approve");

        // Assert
        $response->assertOk();
        $profile->refresh();
        $this->assertEquals('approved', $profile->status);
    }

    /** @test */
    public function can_view_suspended_sellers_list(): void
    {
        // Arrange
        SellerProfile::factory()->count(3)->suspended()->create();
        SellerProfile::factory()->count(2)->approved()->create();

        // Act
        $response = $this->get('/admin/sellers/suspended');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('sellers')
            ->has('sellers.data', 3)
        );
    }

    /** @test */
    public function can_view_rejected_sellers_list(): void
    {
        // Arrange
        SellerProfile::factory()->count(4)->rejected()->create();
        SellerProfile::factory()->count(2)->approved()->create();

        // Act
        $response = $this->get('/admin/sellers/rejected');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('sellers')
            ->has('sellers.data', 4)
        );
    }

    /** @test */
    public function rejected_sellers_list_includes_rejection_details(): void
    {
        // Arrange
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->rejected()->create([
            'user_id' => $seller->id,
            'rejection_reason' => 'Incomplete documentation',
            'rejected_at' => now(),
            'rejected_by' => $admin->id,
        ]);

        // Act
        $response = $this->get('/admin/sellers/rejected');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('sellers')
            ->where('sellers.data.0.rejection_reason', 'Incomplete documentation')
            ->where('sellers.data.0.rejected_by.name', $admin->name)
        );
    }

    /** @test */
    public function rejected_seller_can_be_approved(): void
    {
        // Arrange
        $seller = User::factory()->create();
        $profile = SellerProfile::factory()->rejected()->create(['user_id' => $seller->id]);

        // Act
        $response = $this->patchJson("/api/admin/sellers/{$profile->id}/approve");

        // Assert
        $response->assertOk();
        $profile->refresh();
        $this->assertEquals('approved', $profile->status);
    }

    /** @test */
    public function viewing_rejected_sellers_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->get('/admin/sellers/rejected');

        // Assert
        $response->assertStatus(403);
    }
}
