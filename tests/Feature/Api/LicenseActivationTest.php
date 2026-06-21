<?php

namespace Tests\Feature\Api;

use App\Modules\Api\Models\LicenseActivation;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

/**
 * Feature tests for the License Activation API.
 * 
 * Tests the complete license activation workflow including:
 * - License activation
 * - Deactivation
 * - Status checking
 * - Pre-activation validation
 * - Error handling
 */
class LicenseActivationTest extends TestCase
{
    use RefreshDatabase;

    protected User $seller;
    protected User $buyer;
    protected Product $product;
    protected Order $order;
    protected OrderItem $orderItem;
    protected string $validLicenseKey = '5A6A4992-F2BD1622-377C2C38-0C99C8E6';

    protected function setUp(): void
    {
        parent::setUp();

        // Create seller with approved store
        $this->seller = User::factory()->create();
        $this->seller->seller()->create([
            'display_name' => 'Test Software Store',
            'status' => 'approved',
        ]);

        // Create product
        $this->product = Product::factory()->create([
            'seller_id' => $this->seller->id,
            'title' => 'Premium Software',
            'price' => 99.99,
        ]);

        // Create buyer
        $this->buyer = User::factory()->create();

        // Create completed order
        $this->order = Order::factory()->create([
            'user_id' => $this->buyer->id,
            'status' => 'completed',
            'total' => 99.99,
        ]);

        // Create order item with license key
        $this->orderItem = OrderItem::factory()->create([
            'order_id' => $this->order->id,
            'product_id' => $this->product->id,
            'seller_id' => $this->seller->id,
            'license_key' => $this->validLicenseKey,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'license_type' => 'regular',
            'price' => 99.99,
            'support_until' => now()->addMonths(6),
        ]);
    }

    #[Test]
    public function license_can_be_activated_successfully(): void
    {
        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'license_key' => $this->validLicenseKey,
                    'license_type' => 'regular',
                ],
            ])
            ->assertJsonStructure([
                'success',
                'data' => [
                    'license_key',
                    'license_type',
                    'product' => ['id', 'name', 'slug', 'version'],
                    'activation' => ['id', 'domain', 'activated_at', 'ip_address'],
                    'activations' => ['current', 'max', 'remaining'],
                    'support' => ['active', 'until'],
                ],
            ]);

        // Verify activation was recorded in database
        $this->assertDatabaseHas('license_activations', [
            'order_item_id' => $this->orderItem->id,
            'license_key' => $this->validLicenseKey,
            'status' => 'active',
        ]);
    }

    #[Test]
    public function license_can_be_activated_with_domain(): void
    {
        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'example.com',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'activation' => [
                        'domain' => 'example.com',
                    ],
                ],
            ]);

        $this->assertDatabaseHas('license_activations', [
            'order_item_id' => $this->orderItem->id,
            'domain' => 'example.com',
            'status' => 'active',
        ]);
    }

    #[Test]
    public function activation_fails_for_invalid_license_key(): void
    {
        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => 'INVALID1-INVALID2-INVALID3-INVALID4',
        ]);

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'error' => 'License key not found',
            ]);
    }

    #[Test]
    public function activation_fails_for_incomplete_order(): void
    {
        // Update order to pending status
        $this->order->update(['status' => 'pending']);

        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
        ]);

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'error' => 'This license is not yet available. Order status: pending',
            ]);
    }

    #[Test]
    public function activation_fails_for_refunded_license(): void
    {
        $this->orderItem->update(['refunded_at' => now()]);

        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
        ]);

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'error' => 'This license has been refunded',
            ]);
    }

    #[Test]
    public function activation_fails_when_limit_reached(): void
    {
        // Create max activations (default is 1)
        LicenseActivation::create([
            'order_item_id' => $this->orderItem->id,
            'license_key' => $this->validLicenseKey,
            'domain' => 'first-site.com',
            'ip_address' => '127.0.0.1',
            'status' => 'active',
        ]);

        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'second-site.com',
        ]);

        $response->assertStatus(409)
            ->assertJson([
                'success' => false,
                'error' => 'Activation limit reached. Maximum 1 activation(s) allowed.',
            ]);
    }

    #[Test]
    public function same_domain_reactivation_returns_success(): void
    {
        // First activation
        $response1 = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'example.com',
        ]);

        $response1->assertStatus(200);

        // Second activation for same domain (should succeed - idempotent)
        $response2 = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'example.com',
        ]);

        $response2->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Domain already activated',
            ]);

        // Should only have one activation record
        $this->assertEquals(1, LicenseActivation::where('order_item_id', $this->orderItem->id)->count());
    }

    #[Test]
    public function validation_fails_for_invalid_license_key_format(): void
    {
        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => 'INVALID-FORMAT',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['license_key']);
    }

    #[Test]
    public function validation_fails_for_missing_license_key(): void
    {
        $response = $this->postJson('/api/v1/license/activate', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['license_key']);
    }

    #[Test]
    public function validation_fails_for_invalid_domain_format(): void
    {
        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'not a valid domain!',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['domain']);
    }

    #[Test]
    public function license_status_can_be_retrieved(): void
    {
        // First activate the license
        $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'example.com',
        ]);

        $response = $this->getJson('/api/v1/license/status?license_key=' . $this->validLicenseKey);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'license_key' => $this->validLicenseKey,
                    'license_type' => 'regular',
                    'activation_status' => [
                        'is_activated' => true,
                        'current_activations' => 1,
                    ],
                ],
            ])
            ->assertJsonStructure([
                'success',
                'data' => [
                    'license_key',
                    'license_type',
                    'product' => ['id', 'name', 'version'],
                    'activation_status' => ['is_activated', 'activated_at', 'current_activations', 'max_activations', 'remaining_activations'],
                    'active_domains',
                    'support' => ['active', 'until'],
                ],
            ]);
    }

    #[Test]
    public function license_status_returns_not_found_for_invalid_key(): void
    {
        $response = $this->getJson('/api/v1/license/status?license_key=INVALID1-INVALID2-INVALID3-INVALID4');

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'error' => 'License key not found',
            ]);
    }

    #[Test]
    public function can_check_if_license_can_be_activated(): void
    {
        $response = $this->getJson('/api/v1/license/check?license_key=' . $this->validLicenseKey);

        $response->assertStatus(200)
            ->assertJson([
                'can_activate' => true,
            ]);
    }

    #[Test]
    public function check_returns_false_when_limit_reached(): void
    {
        // Create activation to reach limit
        LicenseActivation::create([
            'order_item_id' => $this->orderItem->id,
            'license_key' => $this->validLicenseKey,
            'domain' => 'example.com',
            'ip_address' => '127.0.0.1',
            'status' => 'active',
        ]);

        $response = $this->getJson('/api/v1/license/check?license_key=' . $this->validLicenseKey);

        $response->assertStatus(200)
            ->assertJson([
                'can_activate' => false,
                'reason' => 'Activation limit reached',
                'remaining' => 0,
            ]);
    }

    #[Test]
    public function license_can_be_deactivated(): void
    {
        // First activate
        $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'example.com',
        ]);

        // Then deactivate
        $response = $this->postJson('/api/v1/license/deactivate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'example.com',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'license_key' => $this->validLicenseKey,
                    'domain' => 'example.com',
                ],
            ]);

        // Verify deactivation in database
        $this->assertDatabaseHas('license_activations', [
            'order_item_id' => $this->orderItem->id,
            'domain' => 'example.com',
            'status' => 'deactivated',
        ]);
    }

    #[Test]
    public function deactivation_fails_for_non_existent_domain(): void
    {
        $response = $this->postJson('/api/v1/license/deactivate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'nonexistent.com',
        ]);

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'error' => 'No active activation found for this domain',
            ]);
    }

    #[Test]
    public function license_key_is_case_insensitive(): void
    {
        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => strtolower($this->validLicenseKey),
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);
    }

    #[Test]
    public function domain_is_normalized_to_lowercase(): void
    {
        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
            'domain' => 'EXAMPLE.COM',
        ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('license_activations', [
            'domain' => 'example.com',
        ]);
    }

    #[Test]
    public function rate_limiting_is_applied(): void
    {
        // Make 6 requests (limit is 5 per minute)
        for ($i = 0; $i < 6; $i++) {
            $response = $this->postJson('/api/v1/license/activate', [
                'license_key' => 'INVALID1-INVALID2-INVALID3-INVALID4',
            ]);
        }

        // The 6th request should be rate limited
        $response->assertStatus(429);
    }

    #[Test]
    public function activation_records_ip_address(): void
    {
        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
        ], [
            'REMOTE_ADDR' => '192.168.1.100',
        ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('license_activations', [
            'order_item_id' => $this->orderItem->id,
            'ip_address' => '192.168.1.100',
        ]);
    }

    #[Test]
    public function activation_updates_order_item_activated_at(): void
    {
        $this->assertNull($this->orderItem->license_activated_at);

        $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
        ])->assertStatus(200);

        $this->orderItem->refresh();
        $this->assertNotNull($this->orderItem->license_activated_at);
    }

    #[Test]
    public function support_status_is_included_in_response(): void
    {
        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'support' => [
                        'active' => true,
                    ],
                ],
            ]);
    }

    #[Test]
    public function expired_support_is_reflected_in_response(): void
    {
        // Set support to expired
        $this->orderItem->update(['support_until' => now()->subDay()]);

        $response = $this->postJson('/api/v1/license/activate', [
            'license_key' => $this->validLicenseKey,
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'support' => [
                        'active' => false,
                    ],
                ],
            ]);
    }
}
