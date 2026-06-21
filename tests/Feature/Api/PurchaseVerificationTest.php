<?php

namespace Tests\Feature\Api;

use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PurchaseVerificationTest extends TestCase
{
    use RefreshDatabase;

    protected User $seller;
    protected User $buyer;
    protected User $otherSeller;
    protected Product $product;
    protected Order $order;
    protected OrderItem $orderItem;

    protected function setUp(): void
    {
        parent::setUp();

        // Create sellers
        $this->seller = User::factory()->create();
        $this->seller->seller()->create([
            'display_name' => 'Test Store',
            'status' => 'approved',
        ]);

        $this->otherSeller = User::factory()->create();
        $this->otherSeller->seller()->create([
            'display_name' => 'Other Store',
            'status' => 'approved',
        ]);

        // Create buyer
        $this->buyer = User::factory()->create();

        // Create product
        $this->product = Product::factory()->create([
            'seller_id' => $this->seller->id,
            'title' => 'Test Product',
            'slug' => 'test-product',
            'price' => 29.99,
        ]);

        // Create order
        $this->order = Order::factory()->create([
            'user_id' => $this->buyer->id,
            'status' => 'completed',
        ]);

        // Create order item with purchase code
        $this->orderItem = OrderItem::factory()->create([
            'order_id' => $this->order->id,
            'product_id' => $this->product->id,
            'seller_id' => $this->seller->id,
            'purchase_code' => 'A1B2-C3D4-E5F6-7890',
            'license_type' => 'regular',
            'price' => 29.99,
            'support_until' => now()->addMonths(6),
        ]);
    }

    #[Test]
    public function seller_can_verify_valid_purchase_code()
    {
        // Create API token for seller
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'purchase_code',
                    'license_type',
                    'item' => ['id', 'name', 'slug'],
                    'buyer' => ['id', 'username', 'email_hash'],
                    'price' => ['amount', 'currency'],
                    'purchased_at',
                    'support_until',
                    'support_active',
                ],
            ])
            ->assertJson([
                'success' => true,
                'data' => [
                    'purchase_code' => 'A1B2-C3D4-E5F6-7890',
                    'license_type' => 'regular',
                ],
            ]);
    }

    #[Test]
    public function verification_fails_for_invalid_purchase_code()
    {
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=AAAA-BBBB-CCCC-DDDD');

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'error' => 'Invalid purchase code',
            ]);
    }

    #[Test]
    public function verification_fails_for_other_seller_product()
    {
        // Create token for a different seller
        $token = $this->otherSeller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'error' => 'This purchase code does not belong to your products',
            ]);
    }

    #[Test]
    public function verification_fails_for_refunded_purchase()
    {
        // Mark order item as refunded
        $this->orderItem->update(['refunded_at' => now()]);

        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(410)
            ->assertJson([
                'success' => false,
                'error' => 'This purchase has been refunded',
            ]);
    }

    #[Test]
    public function verification_fails_without_authentication()
    {
        $response = $this->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(401);
    }

    #[Test]
    public function verification_fails_for_non_seller()
    {
        // Create token for buyer (not a seller)
        $token = $this->buyer->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(403);
    }

    #[Test]
    public function verification_requires_valid_code_format()
    {
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=invalid-format');

        $response->assertStatus(422);
    }

    #[Test]
    public function verification_shows_expired_support_status()
    {
        // Set support as expired
        $this->orderItem->update(['support_until' => now()->subDay()]);

        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'support_active' => false,
                ],
            ]);
    }

    #[Test]
    public function verification_works_case_insensitive()
    {
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=a1b2-c3d4-e5f6-7890');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);
    }

    #[Test]
    public function verification_fails_for_incomplete_order()
    {
        // Update order status to pending
        $this->order->update(['status' => 'pending']);

        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(400)
            ->assertJson([
                'success' => false,
                'error' => 'This purchase is not yet completed',
            ]);
    }

    #[Test]
    public function verification_requires_purchase_code_parameter()
    {
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase');

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['code']);
    }

    #[Test]
    public function verification_rejects_malformed_purchase_code()
    {
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $malformedCodes = [
            'XXXX-XXXX-XXXX-XXXX', // Invalid hex characters
            'A1B2C3D4E5F67890', // Missing dashes
            'A1B2-C3D4-E5F6', // Too short
            'A1B2-C3D4-E5F6-7890-EXTRA', // Too long
            'A1B2-C3D4-E5F6-789', // Missing character
        ];

        foreach ($malformedCodes as $code) {
            $response = $this->withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
            ])->getJson('/api/v1/verify-purchase?code=' . $code);

            $response->assertStatus(422);
        }
    }

    #[Test]
    public function verification_includes_all_required_response_fields()
    {
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'purchase_code',
                    'license_type',
                    'item' => [
                        'id',
                        'name',
                        'slug',
                        'version',
                    ],
                    'buyer' => [
                        'id',
                        'username',
                        'email_hash',
                    ],
                    'price' => [
                        'amount',
                        'currency',
                    ],
                    'purchased_at',
                    'support_until',
                    'support_active',
                ],
            ]);

        // Verify data types
        $data = $response->json('data');
        $this->assertIsString($data['purchase_code']);
        $this->assertIsString($data['license_type']);
        $this->assertIsArray($data['item']);
        $this->assertIsArray($data['buyer']);
        $this->assertIsArray($data['price']);
        $this->assertIsNumeric($data['price']['amount']);
        $this->assertIsString($data['purchased_at']);
        $this->assertIsBool($data['support_active']);
    }

    #[Test]
    public function verification_response_has_correct_item_data()
    {
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(200)
            ->assertJsonPath('data.item.id', $this->product->id)
            ->assertJsonPath('data.item.name', $this->orderItem->product_title)
            ->assertJsonPath('data.item.slug', $this->orderItem->product_slug);
    }

    #[Test]
    public function verification_response_has_correct_buyer_data()
    {
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(200);

        $data = $response->json('data');
        $this->assertEquals($this->buyer->id, $data['buyer']['id']);
        $this->assertEquals($this->buyer->username ?? $this->buyer->name, $data['buyer']['username']);
        $this->assertNotEquals($this->buyer->email, $data['buyer']['email_hash']); // Should be hashed
    }

    #[Test]
    public function rate_limiting_is_applied_to_verification_endpoint()
    {
        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        // Make 61 requests (limit is 60 per minute)
        for ($i = 0; $i < 61; $i++) {
            $response = $this->withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
            ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

            if ($i < 60) {
                $this->assertNotEquals(429, $response->status(), "Request $i should not be rate limited");
            } else {
                $this->assertEquals(429, $response->status(), "Request $i should be rate limited");
            }
        }
    }

    #[Test]
    public function verification_with_extended_license()
    {
        // Update to extended license
        $this->orderItem->update(['license_type' => 'extended']);

        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'license_type' => 'extended',
                ],
            ]);
    }

    #[Test]
    public function verification_with_no_support_expiration()
    {
        // Remove support expiration (lifetime support)
        $this->orderItem->update(['support_until' => null]);

        $token = $this->seller->createToken('test-token', ['verify-purchase'])->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/verify-purchase?code=A1B2-C3D4-E5F6-7890');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'support_active' => true, // No expiration means lifetime support
                ],
            ])
            ->assertJsonMissing(['support_until']);
    }
}
