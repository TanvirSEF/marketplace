<?php

namespace Tests\Feature\Vendor;

use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SellerOnboardingTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function authenticated_user_can_view_become_seller_page(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->get('/become-seller');

        // Assert
        $response->assertOk();
    }

    /** @test */
    public function guest_cannot_view_become_seller_page(): void
    {
        // Act
        $response = $this->get('/become-seller');

        // Assert
        $response->assertRedirect('/login');
    }

    /** @test */
    public function user_can_submit_seller_application(): void
    {
        // Arrange
        $user = User::factory()->create();
        $applicationData = [
            'display_name' => 'Test Store',
            'company_name' => 'Test Company LLC',
            'country' => 'United States',
            'bio' => 'We sell amazing digital products',
            'website' => 'https://teststore.com',
            'terms_accepted' => true,
        ];

        // Act
        $response = $this->actingAs($user)->postJson('/api/seller/apply', $applicationData);

        // Assert
        $response->assertOk();
        $response->assertJson(['success' => true]);
        
        $this->assertDatabaseHas('seller_profiles', [
            'user_id' => $user->id,
            'display_name' => 'Test Store',
            'country' => 'United States',
            'status' => 'pending',
        ]);
    }

    /** @test */
    public function application_requires_country(): void
    {
        // Arrange
        $user = User::factory()->create();
        $applicationData = [
            'display_name' => 'Test Store',
            'terms_accepted' => true,
            // country is missing
        ];

        // Act
        $response = $this->actingAs($user)->postJson('/api/seller/apply', $applicationData);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['country']);
    }

    /** @test */
    public function application_requires_terms_acceptance(): void
    {
        // Arrange
        $user = User::factory()->create();
        $applicationData = [
            'country' => 'United States',
            // terms_accepted is missing
        ];

        // Act
        $response = $this->actingAs($user)->postJson('/api/seller/apply', $applicationData);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['terms_accepted']);
    }

    /** @test */
    public function user_cannot_submit_duplicate_application(): void
    {
        // Arrange
        $user = User::factory()->create();
        SellerProfile::factory()->create(['user_id' => $user->id]);

        $applicationData = [
            'country' => 'United States',
            'terms_accepted' => true,
        ];

        // Act
        $response = $this->actingAs($user)->postJson('/api/seller/apply', $applicationData);

        // Assert
        $response->assertStatus(400);
        $response->assertJson(['success' => false]);
    }

    /** @test */
    public function approved_seller_redirects_to_dashboard(): void
    {
        // Arrange
        $user = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $user->id]);

        // Act
        $response = $this->actingAs($user)->get('/become-seller');

        // Assert
        $response->assertRedirect('/seller/dashboard');
    }

    /** @test */
    public function pending_seller_sees_application_status(): void
    {
        // Arrange
        $user = User::factory()->create();
        $profile = SellerProfile::factory()->pending()->create(['user_id' => $user->id]);

        // Act
        $response = $this->actingAs($user)->get('/become-seller');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('vendor/application-status')
            ->has('profile')
        );
    }

    /** @test */
    public function user_can_check_seller_status(): void
    {
        // Arrange
        $user = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create(['user_id' => $user->id]);

        // Act
        $response = $this->actingAs($user)->getJson('/api/seller/status');

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'data' => [
                'has_profile' => true,
                'is_approved' => true,
                'status' => 'approved',
            ],
        ]);
    }

    /** @test */
    public function user_without_profile_shows_correct_status(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->getJson('/api/seller/status');

        // Assert
        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'data' => [
                'has_profile' => false,
                'is_approved' => false,
                'status' => null,
            ],
        ]);
    }

    /** @test */
    public function approved_seller_can_access_dashboard(): void
    {
        // Arrange
        $user = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $user->id]);

        // Act
        $response = $this->actingAs($user)->get('/seller/dashboard');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('vendor/dashboard')
            ->has('profile')
            ->has('metrics')
        );
    }

    /** @test */
    public function pending_seller_cannot_access_dashboard(): void
    {
        // Arrange
        $user = User::factory()->create();
        SellerProfile::factory()->pending()->create(['user_id' => $user->id]);

        // Act
        $response = $this->actingAs($user)->get('/seller/dashboard');

        // Assert - Now redirects with warning message instead of 403
        $response->assertRedirect('/dashboard');
        $response->assertSessionHas('warning');
    }

    /** @test */
    public function user_without_profile_cannot_access_dashboard(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->get('/seller/dashboard');

        // Assert - Now redirects to application page instead of 403
        $response->assertRedirect('/become-seller');
        $response->assertSessionHas('info');
    }

    /** @test */
    public function seller_can_update_profile(): void
    {
        // Arrange
        $user = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create([
            'user_id' => $user->id,
            'display_name' => 'Old Name',
        ]);

        $updateData = [
            'display_name' => 'New Store Name',
            'bio' => 'Updated bio',
            'website' => 'https://newsite.com',
        ];

        // Act
        $response = $this->actingAs($user)->putJson('/api/seller/profile', $updateData);

        // Assert
        $response->assertOk();
        $this->assertDatabaseHas('seller_profiles', [
            'id' => $profile->id,
            'display_name' => 'New Store Name',
            'bio' => 'Updated bio',
        ]);
    }

    /** @test */
    public function seller_cannot_update_restricted_fields(): void
    {
        // Arrange
        $user = User::factory()->create();
        $profile = SellerProfile::factory()->approved()->create([
            'user_id' => $user->id,
            'status' => 'approved',
        ]);

        $maliciousData = [
            'display_name' => 'New Name',
            'status' => 'suspended', // Should not be updatable
            'user_id' => 999, // Should not be updatable
        ];

        // Act
        $response = $this->actingAs($user)->putJson('/api/seller/profile', $maliciousData);

        // Assert
        $response->assertOk();
        $this->assertDatabaseHas('seller_profiles', [
            'id' => $profile->id,
            'status' => 'approved', // Should remain unchanged
            'user_id' => $user->id, // Should remain unchanged
        ]);
    }
}
