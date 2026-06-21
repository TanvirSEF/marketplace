<?php

namespace Tests\Feature\Admin;

use App\Models\Setting;
use App\Modules\User\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class GtmSettingControllerTest extends TestCase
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
    public function admin_can_view_gtm_settings(): void
    {
        $this->actingAs($this->admin);

        $response = $this->getJson('/api/admin/settings/gtm');

        $response->assertOk();
        $response->assertJsonStructure(['gtm_container_id']);
    }

    #[Test]
    public function admin_can_set_valid_gtm_container_id(): void
    {
        $this->actingAs($this->admin);

        $response = $this->putJson('/api/admin/settings/gtm', [
            'gtm_container_id' => 'GTM-ABC123',
        ]);

        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'gtm_container_id' => 'GTM-ABC123',
        ]);

        $this->assertEquals('GTM-ABC123', Setting::get('gtm_container_id'));
    }

    #[Test]
    public function admin_can_update_existing_gtm_container_id(): void
    {
        Setting::set('gtm_container_id', 'GTM-OLD123');

        $this->actingAs($this->admin);

        $response = $this->putJson('/api/admin/settings/gtm', [
            'gtm_container_id' => 'GTM-NEW456',
        ]);

        $response->assertOk();
        $this->assertEquals('GTM-NEW456', Setting::get('gtm_container_id'));
    }

    #[Test]
    public function admin_can_clear_gtm_container_id(): void
    {
        Setting::set('gtm_container_id', 'GTM-CLEAR1');

        $this->actingAs($this->admin);

        $response = $this->putJson('/api/admin/settings/gtm', [
            'gtm_container_id' => null,
        ]);

        $response->assertOk();
        $this->assertEquals('', Setting::get('gtm_container_id'));
    }

    #[Test]
    public function gtm_container_id_validates_format(): void
    {
        $this->actingAs($this->admin);

        $invalidIds = [
            'GTM-abc',
            'gtm-ABC123',
            'UA-12345678',
            'G-ABC123',
            'INVALID',
            'GTM-',
            'GTM-abc123',
        ];

        foreach ($invalidIds as $invalidId) {
            $response = $this->putJson('/api/admin/settings/gtm', [
                'gtm_container_id' => $invalidId,
            ]);

            $response->assertUnprocessable();
            $response->assertJsonValidationErrors(['gtm_container_id']);
        }
    }

    #[Test]
    public function gtm_container_id_accepts_valid_formats(): void
    {
        $this->actingAs($this->admin);

        $validIds = ['GTM-ABC123', 'GTM-ABCDEFGH', 'GTM-A1B2C3D4', 'GTM-X9Z8'];

        foreach ($validIds as $validId) {
            $response = $this->putJson('/api/admin/settings/gtm', [
                'gtm_container_id' => $validId,
            ]);

            $response->assertOk();
            $this->assertEquals($validId, Setting::get('gtm_container_id'));
        }
    }

    #[Test]
    public function gtm_container_id_max_length_is_50(): void
    {
        $this->actingAs($this->admin);

        $response = $this->putJson('/api/admin/settings/gtm', [
            'gtm_container_id' => 'GTM-'.str_repeat('A', 50),
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['gtm_container_id']);
    }

    #[Test]
    public function non_admin_cannot_view_gtm_settings(): void
    {
        $user = User::factory()->create();
        $user->assignRole('buyer');
        $this->actingAs($user);

        $response = $this->getJson('/api/admin/settings/gtm');

        $response->assertForbidden();
    }

    #[Test]
    public function non_admin_cannot_update_gtm_settings(): void
    {
        $user = User::factory()->create();
        $user->assignRole('buyer');
        $this->actingAs($user);

        $response = $this->putJson('/api/admin/settings/gtm', [
            'gtm_container_id' => 'GTM-ABC123',
        ]);

        $response->assertForbidden();
    }

    #[Test]
    public function guest_cannot_view_gtm_settings(): void
    {
        $response = $this->getJson('/api/admin/settings/gtm');

        $response->assertUnauthorized();
    }

    #[Test]
    public function guest_cannot_update_gtm_settings(): void
    {
        $response = $this->putJson('/api/admin/settings/gtm', [
            'gtm_container_id' => 'GTM-ABC123',
        ]);

        $response->assertUnauthorized();
    }

    #[Test]
    public function settings_page_includes_gtm_container_id(): void
    {
        Setting::set('gtm_container_id', 'GTM-TEST99');
        $this->actingAs($this->admin);

        $response = $this->get('/admin/settings');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('gtm_container_id', 'GTM-TEST99')
        );
    }

    #[Test]
    public function settings_page_passes_empty_string_when_no_gtm_id(): void
    {
        $this->actingAs($this->admin);

        $response = $this->get('/admin/settings');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('gtm_container_id', '')
        );
    }

    #[Test]
    public function gtm_script_not_present_when_no_id_set(): void
    {
        $this->actingAs($this->admin);

        $response = $this->get('/admin/dashboard');

        $response->assertOk();
        $response->assertDontSee('googletagmanager.com/gtm.js');
        $response->assertDontSee('googletagmanager.com/ns.html');
    }

    #[Test]
    public function gtm_script_present_when_id_is_set(): void
    {
        Setting::set('gtm_container_id', 'GTM-TESTIN');

        $this->actingAs($this->admin);

        $response = $this->get('/admin/dashboard');

        $response->assertOk();
        $response->assertSee('googletagmanager.com/gtm.js?id=GTM-TESTIN');
        $response->assertSee('googletagmanager.com/ns.html?id=GTM-TESTIN');
    }

    #[Test]
    public function gtm_cache_is_cleared_on_update(): void
    {
        Setting::set('gtm_container_id', 'GTM-OLD999');

        $this->actingAs($this->admin);

        $this->putJson('/api/admin/settings/gtm', [
            'gtm_container_id' => 'GTM-NEW999',
        ]);

        $this->assertEquals('GTM-NEW999', Setting::get('gtm_container_id'));

        $this->get('/admin/dashboard')
            ->assertSee('GTM-NEW999')
            ->assertDontSee('GTM-OLD999');
    }
}
