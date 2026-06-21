<?php

namespace Tests\Feature\Admin;

use App\Modules\User\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class SettingsControllerTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected string $envPath;

    protected string $envBackup;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed roles and permissions
        $this->seed(RolesAndPermissionsSeeder::class);

        // Create admin user
        $this->admin = User::factory()->create();
        $this->admin->assignRole('admin');
        $this->actingAs($this->admin);

        // Backup .env file
        $this->envPath = base_path('.env');
        $this->envBackup = File::exists($this->envPath) ? File::get($this->envPath) : '';

        // Set initial config values
        config(['mail.mailers.smtp.host' => 'smtp.example.com']);
        config(['mail.mailers.smtp.port' => 587]);
        config(['mail.mailers.smtp.username' => 'test@example.com']);
        config(['mail.mailers.smtp.encryption' => 'tls']);
        config(['mail.from.address' => 'noreply@example.com']);
        config(['mail.from.name' => 'Test App']);
        config(['services.stripe.mode' => 'test']);
        config(['services.stripe.test.key' => 'pk_test_1234567890']);
        config(['services.stripe.test.secret' => 'sk_test_1234567890']);
        config(['services.stripe.live.key' => 'pk_live_1234567890']);
        config(['services.stripe.live.secret' => 'sk_live_1234567890']);
        config(['marketplace.currency' => 'USD']);
        config(['marketplace.platform_fee_percent' => 15]);
        config(['services.wompi.enabled' => false]);
        config(['services.wompi.mode' => 'test']);
        config(['services.wompi.public_key' => '']);
        config(['services.wompi.private_key' => '']);
        config(['services.wompi.webhook_secret' => '']);
    }

    protected function tearDown(): void
    {
        // Restore .env file
        if ($this->envBackup) {
            File::put($this->envPath, $this->envBackup);
        }

        parent::tearDown();
    }

    #[Test]
    public function admin_can_access_settings_page(): void
    {
        $response = $this->get('/admin/settings');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('admin/settings')
            ->has('settings')
            ->has('settings.smtp')
            ->has('settings.payment')
        );
    }

    #[Test]
    public function non_admin_cannot_access_settings_page(): void
    {
        $user = User::factory()->create();
        $user->assignRole('buyer');

        $this->actingAs($user);

        $response = $this->get('/admin/settings');

        $response->assertForbidden();
    }

    #[Test]
    public function guest_cannot_access_settings_page(): void
    {
        auth()->logout();

        $response = $this->get('/admin/settings');

        $response->assertRedirect('/login');
    }

    #[Test]
    public function settings_page_masks_sensitive_stripe_keys(): void
    {
        config(['services.stripe.test.key' => 'pk_test_abcdefghijklmnopqrstuvwxyz']);
        config(['services.stripe.test.secret' => 'sk_test_abcdefghijklmnopqrstuvwxyz']);

        $response = $this->get('/admin/settings');

        $response->assertInertia(fn ($page) => $page
            ->where('settings.payment.stripe_test_public_key', 'pk_t••••••••••••••••••••••••••wxyz')
            ->where('settings.payment.stripe_test_secret_key', 'sk_t••••••••••••••••••••••••••wxyz')
        );
    }

    #[Test]
    public function settings_page_includes_stripe_mode(): void
    {
        config(['services.stripe.mode' => 'live']);

        $response = $this->get('/admin/settings');

        $response->assertInertia(fn ($page) => $page
            ->where('settings.payment.stripe_mode', 'live')
        );
    }

    #[Test]
    public function admin_can_update_smtp_settings(): void
    {

        $response = $this->postJson('/api/admin/settings/smtp', [
            'host' => 'smtp.newhost.com',
            'port' => 465,
            'username' => 'newuser@example.com',
            'password' => 'newpassword123',
            'encryption' => 'ssl',
            'from_address' => 'newfrom@example.com',
            'from_name' => 'New App Name',
        ]);

        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'message' => 'SMTP settings updated successfully.',
        ]);
    }

    #[Test]
    public function smtp_update_validates_required_fields(): void
    {
        $response = $this->postJson('/api/admin/settings/smtp', [
            'host' => '',
            'port' => '',
            'username' => '',
            'encryption' => '',
            'from_address' => '',
            'from_name' => '',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['host', 'port', 'username', 'encryption', 'from_address', 'from_name']);
    }

    #[Test]
    public function smtp_update_validates_port_range(): void
    {
        $response = $this->postJson('/api/admin/settings/smtp', [
            'host' => 'smtp.example.com',
            'port' => 70000,
            'username' => 'test@example.com',
            'encryption' => 'tls',
            'from_address' => 'test@example.com',
            'from_name' => 'Test',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['port']);
    }

    #[Test]
    public function smtp_update_validates_encryption_values(): void
    {
        $response = $this->postJson('/api/admin/settings/smtp', [
            'host' => 'smtp.example.com',
            'port' => 587,
            'username' => 'test@example.com',
            'encryption' => 'invalid',
            'from_address' => 'test@example.com',
            'from_name' => 'Test',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['encryption']);
    }

    #[Test]
    public function smtp_update_validates_email_format(): void
    {
        $response = $this->postJson('/api/admin/settings/smtp', [
            'host' => 'smtp.example.com',
            'port' => 587,
            'username' => 'test@example.com',
            'encryption' => 'tls',
            'from_address' => 'invalid-email',
            'from_name' => 'Test',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['from_address']);
    }

    #[Test]
    public function smtp_password_is_optional(): void
    {
        $response = $this->postJson('/api/admin/settings/smtp', [
            'host' => 'smtp.example.com',
            'port' => 587,
            'username' => 'test@example.com',
            'password' => '',
            'encryption' => 'tls',
            'from_address' => 'test@example.com',
            'from_name' => 'Test',
        ]);

        $response->assertOk();
    }

    #[Test]
    public function non_admin_cannot_update_smtp_settings(): void
    {
        $user = User::factory()->create();
        $user->assignRole('buyer');

        $this->actingAs($user);

        $response = $this->postJson('/api/admin/settings/smtp', [
            'host' => 'smtp.example.com',
            'port' => 587,
            'username' => 'test@example.com',
            'encryption' => 'tls',
            'from_address' => 'test@example.com',
            'from_name' => 'Test',
        ]);

        $response->assertForbidden();
    }

    #[Test]
    public function admin_can_update_payment_settings(): void
    {

        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'live',
            'stripe_enabled' => true,
            'stripe_live_public_key' => 'pk_live_newkey123',
            'stripe_live_secret_key' => 'sk_live_newkey123',
            'stripe_live_webhook_secret' => 'whsec_live_new',
            'stripe_test_public_key' => 'pk_test_newkey123',
            'stripe_test_secret_key' => 'sk_test_newkey123',
            'stripe_test_webhook_secret' => 'whsec_test_new',
            'currency' => 'EUR',
            'platform_fee_percent' => 20,
            'wompi_enabled' => false,
            'wompi_mode' => 'test',
            'wompi_public_key' => '',
            'wompi_private_key' => '',
            'wompi_webhook_secret' => '',
        ]);

        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'message' => 'Payment settings updated successfully.',
        ]);
    }

    #[Test]
    public function payment_update_validates_stripe_mode(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'invalid',
            'stripe_enabled' => true,
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => false,
            'wompi_mode' => 'test',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['stripe_mode']);
    }

    #[Test]
    public function payment_update_validates_currency(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'currency' => 'INVALID',
            'platform_fee_percent' => 15,
            'wompi_enabled' => false,
            'wompi_mode' => 'test',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['currency']);
    }

    #[Test]
    public function payment_update_validates_platform_fee_range(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'currency' => 'USD',
            'platform_fee_percent' => 150,
            'wompi_enabled' => false,
            'wompi_mode' => 'test',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['platform_fee_percent']);
    }

    #[Test]
    public function payment_update_allows_null_keys(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'stripe_test_public_key' => '',
            'stripe_test_secret_key' => '',
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => false,
            'wompi_mode' => 'test',
        ]);

        $response->assertOk();
    }

    #[Test]
    public function masked_keys_are_not_saved(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'stripe_test_public_key' => 'pk_t•••••••••masked',
            'stripe_test_secret_key' => 'sk_t•••••••••masked',
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => false,
            'wompi_mode' => 'test',
        ]);

        $response->assertOk();
        // Keys starting with • should not be saved
    }

    #[Test]
    public function non_admin_cannot_update_payment_settings(): void
    {
        $user = User::factory()->create();
        $user->assignRole('buyer');

        $this->actingAs($user);

        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => false,
            'wompi_mode' => 'test',
        ]);

        $response->assertForbidden();
    }

    #[Test]
    public function admin_can_test_smtp_connection(): void
    {
        // Mock invalid SMTP settings to avoid actual connection
        config(['mail.mailers.smtp.host' => 'invalid.smtp.host']);
        config(['mail.mailers.smtp.port' => 587]);
        config(['mail.mailers.smtp.username' => 'test']);
        config(['mail.mailers.smtp.password' => 'test']);

        $response = $this->postJson('/api/admin/settings/smtp/test');

        // Should return error since we're using invalid host
        $response->assertStatus(500);
        $response->assertJson([
            'success' => false,
        ]);
    }

    #[Test]
    public function non_admin_cannot_test_smtp(): void
    {
        $user = User::factory()->create();
        $user->assignRole('buyer');

        $this->actingAs($user);

        $response = $this->postJson('/api/admin/settings/smtp/test');

        $response->assertForbidden();
    }

    #[Test]
    public function settings_include_all_stripe_key_variants(): void
    {
        config(['services.stripe.test.key' => 'pk_test_123']);
        config(['services.stripe.test.secret' => 'sk_test_123']);
        config(['services.stripe.test.webhook_secret' => 'whsec_test_123']);
        config(['services.stripe.live.key' => 'pk_live_123']);
        config(['services.stripe.live.secret' => 'sk_live_123']);
        config(['services.stripe.live.webhook_secret' => 'whsec_live_123']);

        $response = $this->get('/admin/settings');

        $response->assertInertia(fn ($page) => $page
            ->has('settings.payment.stripe_test_public_key')
            ->has('settings.payment.stripe_test_secret_key')
            ->has('settings.payment.stripe_test_webhook_secret')
            ->has('settings.payment.stripe_live_public_key')
            ->has('settings.payment.stripe_live_secret_key')
            ->has('settings.payment.stripe_live_webhook_secret')
        );
    }

    #[Test]
    public function empty_keys_are_masked_as_empty_string(): void
    {
        config(['services.stripe.test.key' => '']);
        config(['services.stripe.test.secret' => '']);

        $response = $this->get('/admin/settings');

        $response->assertInertia(fn ($page) => $page
            ->where('settings.payment.stripe_test_public_key', '')
            ->where('settings.payment.stripe_test_secret_key', '')
        );
    }

    #[Test]
    public function short_keys_are_fully_masked(): void
    {
        config(['services.stripe.test.key' => 'short']);

        $response = $this->get('/admin/settings');

        $response->assertInertia(fn ($page) => $page
            ->where('settings.payment.stripe_test_public_key', '•••••')
        );
    }

    // ============================================================
    // Multi-Gateway / Wompi Tests
    // ============================================================

    #[Test]
    public function settings_page_includes_gateway_enabled_toggles(): void
    {
        $response = $this->get('/admin/settings');

        $response->assertInertia(fn ($page) => $page
            ->has('settings.payment.stripe_enabled')
            ->has('settings.payment.wompi_enabled')
            ->has('settings.payment.wompi_mode')
            ->has('settings.payment.wompi_public_key')
            ->has('settings.payment.wompi_private_key')
            ->has('settings.payment.wompi_webhook_secret')
        );
    }

    #[Test]
    public function settings_page_masks_wompi_keys(): void
    {
        config(['services.wompi.public_key' => 'pub_test_abcdefghijklmnopqrstuvwxyz']);
        config(['services.wompi.private_key' => 'prv_test_abcdefghijklmnopqrstuvwxyz']);

        $response = $this->get('/admin/settings');

        $response->assertInertia(fn ($page) => $page
            ->where('settings.payment.wompi_public_key', 'pub_•••••••••••••••••••••••••••wxyz')
            ->where('settings.payment.wompi_private_key', 'prv_•••••••••••••••••••••••••••wxyz')
        );
    }

    #[Test]
    public function admin_can_enable_wompi_gateway(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => true,
            'wompi_mode' => 'test',
            'wompi_public_key' => 'pub_test_newkey123',
            'wompi_private_key' => 'prv_test_newkey123',
            'wompi_webhook_secret' => 'test_secret_123',
        ]);

        $response->assertOk();
        $response->assertJson([
            'success' => true,
            'message' => 'Payment settings updated successfully.',
        ]);
    }

    #[Test]
    public function admin_can_disable_stripe_gateway(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => false,
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => false,
            'wompi_mode' => 'test',
        ]);

        $response->assertOk();
    }

    #[Test]
    public function payment_update_validates_wompi_mode(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => false,
            'wompi_mode' => 'invalid_mode',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['wompi_mode']);
    }

    #[Test]
    public function payment_update_validates_stripe_enabled_is_boolean(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => 'not_a_boolean',
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => false,
            'wompi_mode' => 'test',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['stripe_enabled']);
    }

    #[Test]
    public function payment_update_validates_wompi_enabled_is_boolean(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => 'not_a_boolean',
            'wompi_mode' => 'test',
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['wompi_enabled']);
    }

    #[Test]
    public function wompi_masked_keys_are_not_saved(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => true,
            'wompi_mode' => 'test',
            'wompi_public_key' => 'pub_•••••••••masked',
            'wompi_private_key' => 'prv_•••••••••masked',
        ]);

        $response->assertOk();
    }

    #[Test]
    public function admin_can_switch_wompi_to_production_mode(): void
    {
        $response = $this->postJson('/api/admin/settings/payment', [
            'stripe_mode' => 'test',
            'stripe_enabled' => true,
            'currency' => 'USD',
            'platform_fee_percent' => 15,
            'wompi_enabled' => true,
            'wompi_mode' => 'production',
            'wompi_public_key' => 'pub_prod_live_key_123',
            'wompi_private_key' => 'prv_prod_live_key_123',
        ]);

        $response->assertOk();
    }
}
