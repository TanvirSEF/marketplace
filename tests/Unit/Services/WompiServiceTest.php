<?php

namespace Tests\Unit\Services;

use App\Modules\Order\Services\WompiService;
use Tests\TestCase;

class WompiServiceTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Set default valid Wompi config for all tests
        config(['services.wompi.enabled' => true]);
        config(['services.wompi.mode' => 'test']);
        config(['services.wompi.public_key' => 'pub_test_51234567890abcdefghijk']);
        config(['services.wompi.private_key' => 'prv_test_51234567890abcdefghijk']);
        config(['services.wompi.webhook_secret' => 'test_events_secret_12345']);
    }

    // ============================================================
    // isEnabled tests
    // ============================================================

    public function test_is_enabled_returns_true_when_configured(): void
    {
        $service = new WompiService();
        $this->assertTrue($service->isEnabled());
    }

    public function test_is_enabled_returns_false_when_disabled(): void
    {
        config(['services.wompi.enabled' => false]);

        $service = new WompiService();
        $this->assertFalse($service->isEnabled());
    }

    public function test_is_enabled_returns_false_when_private_key_missing(): void
    {
        config(['services.wompi.private_key' => '']);

        $service = new WompiService();
        $this->assertFalse($service->isEnabled());
    }

    public function test_is_enabled_returns_false_when_public_key_missing(): void
    {
        config(['services.wompi.public_key' => '']);

        $service = new WompiService();
        $this->assertFalse($service->isEnabled());
    }

    // ============================================================
    // validateConfiguration tests
    // ============================================================

    public function test_validate_throws_exception_when_public_key_is_missing(): void
    {
        config(['services.wompi.public_key' => '']);

        $service = new WompiService();
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Wompi public key is not configured');

        $service->validateConfiguration();
    }

    public function test_validate_throws_exception_when_private_key_is_missing(): void
    {
        config(['services.wompi.private_key' => '']);

        $service = new WompiService();
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Wompi private key is not configured');

        $service->validateConfiguration();
    }

    public function test_validate_throws_exception_when_public_key_is_placeholder(): void
    {
        config(['services.wompi.public_key' => 'pub_test_your_public_key']);

        $service = new WompiService();
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Wompi public key is using a placeholder value');

        $service->validateConfiguration();
    }

    public function test_validate_throws_exception_when_private_key_is_placeholder(): void
    {
        config(['services.wompi.private_key' => 'prv_test_placeholder_key']);

        $service = new WompiService();
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Wompi private key is using a placeholder value');

        $service->validateConfiguration();
    }

    public function test_validate_passes_with_valid_config(): void
    {
        $service = new WompiService();

        // Should not throw - no exception means pass
        $service->validateConfiguration();
        $this->assertTrue(true);
    }

    // ============================================================
    // Environment / URL tests
    // ============================================================

    public function test_uses_sandbox_url_in_test_mode(): void
    {
        config(['services.wompi.mode' => 'test']);

        $service = new WompiService();
        $this->assertStringContainsString('sandbox.wompi.co', $service->getBaseUrl());
    }

    public function test_uses_production_url_in_production_mode(): void
    {
        config(['services.wompi.mode' => 'production']);

        $service = new WompiService();
        $this->assertStringContainsString('production.wompi.co', $service->getBaseUrl());
    }

    public function test_defaults_to_sandbox_url(): void
    {
        config(['services.wompi.mode' => null]);

        $service = new WompiService();
        $this->assertStringContainsString('sandbox.wompi.co', $service->getBaseUrl());
    }

    // ============================================================
    // Amount conversion tests
    // ============================================================

    public function test_convert_to_wompi_amount(): void
    {
        $service = new WompiService();

        $this->assertEquals(50000, $service->convertToWompiAmount(500.00));
        $this->assertEquals(100, $service->convertToWompiAmount(1.00));
        $this->assertEquals(0, $service->convertToWompiAmount(0.00));
        $this->assertEquals(1, $service->convertToWompiAmount(0.01));
        $this->assertEquals(999999, $service->convertToWompiAmount(9999.99));
    }

    public function test_convert_from_wompi_amount(): void
    {
        $service = new WompiService();

        $this->assertEquals(500.00, $service->convertFromWompiAmount(50000));
        $this->assertEquals(1.00, $service->convertFromWompiAmount(100));
        $this->assertEquals(0.01, $service->convertFromWompiAmount(1));
    }

    public function test_amount_conversion_round_trip(): void
    {
        $service = new WompiService();

        $original = 29.99;
        $cents = $service->convertToWompiAmount($original);
        $recovered = $service->convertFromWompiAmount($cents);

        $this->assertEquals($original, $recovered);
    }

    // ============================================================
    // Public key retrieval test
    // ============================================================

    public function test_get_public_key_returns_configured_key(): void
    {
        $service = new WompiService();
        $this->assertEquals('pub_test_51234567890abcdefghijk', $service->getPublicKey());
    }

    // ============================================================
    // Webhook signature verification tests
    // ============================================================

    public function test_verify_webhook_signature_skips_when_no_secret_configured(): void
    {
        config(['services.wompi.webhook_secret' => '']);

        $service = new WompiService();

        // Should return true and log a warning (tested by behavior, not log assertion)
        $result = $service->verifyWebhookSignature(['transaction' => ['id' => '123']], 'any_signature');
        $this->assertTrue($result);
    }

    public function test_verify_webhook_signature_rejects_invalid_signature(): void
    {
        $service = new WompiService();

        $result = $service->verifyWebhookSignature(
            ['transaction' => ['id' => '123', 'status' => 'APPROVED', 'amount_in_cents' => 50000, 'reference' => 'ORD-2026-001', 'currency' => 'USD']],
            'clearly_invalid_signature'
        );

        $this->assertFalse($result);
    }

    public function test_verify_webhook_signature_accepts_valid_signature(): void
    {
        $service = new WompiService();

        $transaction = [
            'id' => 'txn_12345',
            'status' => 'APPROVED',
            'amount_in_cents' => 50000,
            'reference' => 'ORD-2026-001',
            'currency' => 'USD',
        ];

        $payload = ['transaction' => $transaction];
        $secret = config('services.wompi.webhook_secret');

        // Compute the expected signature the same way the service does
        $properties = [
            $transaction['id'],
            $transaction['status'],
            $transaction['amount_in_cents'],
            $transaction['reference'],
            $transaction['currency'],
        ];
        $concatenated = implode('', $properties) . $secret;
        $validSignature = hash('sha256', $concatenated);

        $result = $service->verifyWebhookSignature($payload, $validSignature);
        $this->assertTrue($result);
    }
}
