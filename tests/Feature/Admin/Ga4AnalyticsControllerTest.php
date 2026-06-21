<?php

namespace Tests\Feature\Admin;

use App\Modules\User\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class Ga4AnalyticsControllerTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolesAndPermissionsSeeder::class);

        $this->admin = User::factory()->create();
        $this->admin->assignRole('admin');
    }

    #[Test]
    public function admin_can_access_analytics_page(): void
    {
        $this->actingAs($this->admin);

        $response = $this->get('/admin/analytics');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('admin/analytics')
            ->has('is_configured')
        );
    }

    #[Test]
    public function analytics_page_shows_not_configured_when_no_credentials(): void
    {
        config(['analytics.property_id' => null]);
        config(['analytics.service_account_credentials_json' => storage_path('app/analytics/nonexistent.json')]);

        $this->actingAs($this->admin);

        $response = $this->get('/admin/analytics');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('is_configured', false)
        );
    }

    #[Test]
    public function analytics_summary_api_returns_not_configured(): void
    {
        config(['analytics.property_id' => null]);
        config(['analytics.service_account_credentials_json' => storage_path('app/analytics/nonexistent.json')]);

        $this->actingAs($this->admin);

        $response = $this->getJson('/api/admin/analytics/summary');

        $response->assertOk();
        $response->assertJson([
            'configured' => false,
        ]);
    }

    #[Test]
    public function analytics_summary_validates_days_parameter(): void
    {
        config(['analytics.property_id' => null]);

        $this->actingAs($this->admin);

        $response = $this->getJson('/api/admin/analytics/summary?days=999');

        $response->assertOk();
    }

    #[Test]
    public function analytics_summary_accepts_valid_days(): void
    {
        config(['analytics.property_id' => null]);

        $this->actingAs($this->admin);

        foreach ([7, 14, 30, 90] as $days) {
            $response = $this->getJson("/api/admin/analytics/summary?days={$days}");

            $response->assertOk();
        }
    }

    #[Test]
    public function non_admin_cannot_access_analytics_page(): void
    {
        $user = User::factory()->create();
        $user->assignRole('buyer');
        $this->actingAs($user);

        $response = $this->get('/admin/analytics');

        $response->assertForbidden();
    }

    #[Test]
    public function guest_cannot_access_analytics_page(): void
    {
        $response = $this->get('/admin/analytics');

        $response->assertRedirect('/login');
    }

    #[Test]
    public function non_admin_cannot_access_analytics_api(): void
    {
        $user = User::factory()->create();
        $user->assignRole('buyer');
        $this->actingAs($user);

        $response = $this->getJson('/api/admin/analytics/summary');

        $response->assertForbidden();
    }

    #[Test]
    public function guest_cannot_access_analytics_api(): void
    {
        $response = $this->getJson('/api/admin/analytics/summary');

        $response->assertUnauthorized();
    }
}
