<?php

namespace Tests\Unit\PaymentNode;

use App\Modules\PaymentNode\Services\HmacService;
use PHPUnit\Framework\TestCase;

class HmacServiceTest extends TestCase
{

    private HmacService $hmacService;
    private string $testApiKey = 'test-api-key-for-hmac-verification';

    protected function setUp(): void
    {
        parent::setUp();
        $this->hmacService = new HmacService();
    }

    public function test_generate_signature_sorts_keys_and_signs(): void
    {
        $data = [
            'zebra' => 'last',
            'amount' => '99.99',
            'currency' => 'USD',
        ];

        $signature = $this->hmacService->generateSignature($data, $this->testApiKey);

        // Manually compute expected signature
        ksort($data);
        $expected = hash_hmac('sha256', json_encode($data), $this->testApiKey);

        $this->assertEquals($expected, $signature);
    }

    public function test_generate_signature_returns_consistent_results(): void
    {
        $data = ['order_id' => '123', 'amount' => '50.00'];

        $sig1 = $this->hmacService->generateSignature($data, $this->testApiKey);
        $sig2 = $this->hmacService->generateSignature($data, $this->testApiKey);

        $this->assertEquals($sig1, $sig2);
    }

    public function test_generate_signature_differs_with_different_keys(): void
    {
        $data = ['order_id' => '123'];

        $sig1 = $this->hmacService->generateSignature($data, 'key-one');
        $sig2 = $this->hmacService->generateSignature($data, 'key-two');

        $this->assertNotEquals($sig1, $sig2);
    }

    public function test_validate_signature_accepts_valid_signature(): void
    {
        $data = ['order_id' => '123', 'amount' => '99.99'];
        $signature = $this->hmacService->generateSignature($data, $this->testApiKey);

        $this->assertTrue($this->hmacService->validateSignature($signature, $data, $this->testApiKey));
    }

    public function test_validate_signature_rejects_invalid_signature(): void
    {
        $data = ['order_id' => '123', 'amount' => '99.99'];

        $this->assertFalse($this->hmacService->validateSignature('invalid-signature', $data, $this->testApiKey));
    }

    public function test_validate_signature_rejects_wrong_key(): void
    {
        $data = ['order_id' => '123'];
        $signature = $this->hmacService->generateSignature($data, 'correct-key');

        $this->assertFalse($this->hmacService->validateSignature($signature, $data, 'wrong-key'));
    }

    public function test_validate_signature_rejects_modified_data(): void
    {
        $data = ['order_id' => '123', 'amount' => '99.99'];
        $signature = $this->hmacService->generateSignature($data, $this->testApiKey);

        $modifiedData = ['order_id' => '123', 'amount' => '1.00'];

        $this->assertFalse($this->hmacService->validateSignature($signature, $modifiedData, $this->testApiKey));
    }

    public function test_generate_signed_payload_returns_data_and_signature(): void
    {
        $data = ['order_id' => '456', 'status' => 'completed'];

        $result = $this->hmacService->generateSignedPayload($data, $this->testApiKey);

        $this->assertArrayHasKey('data', $result);
        $this->assertArrayHasKey('json', $result);
        $this->assertArrayHasKey('signature', $result);
        $this->assertNotEmpty($result['signature']);

        // The returned data should be sorted
        $this->assertEquals(['order_id' => '456', 'status' => 'completed'], $result['data']);

        // The signature should be valid
        $this->assertTrue($this->hmacService->validateSignature($result['signature'], $result['data'], $this->testApiKey));
    }

    public function test_signature_matches_hub_implementation_format(): void
    {
        // This test ensures our HMAC implementation matches the hub's exact format:
        // ksort($data) -> json_encode($data) -> hash_hmac('sha256', $payload, $apiKey)
        $data = [
            'order_id' => '10',
            'amount' => '25.00',
            'currency' => 'USD',
            'product_title' => 'Test Product',
            'customer_email' => 'test@example.com',
        ];

        // Compute exactly as the hub does
        ksort($data);
        $hubSignature = hash_hmac('sha256', json_encode($data), $this->testApiKey);

        // Our service should produce the same result
        $ourSignature = $this->hmacService->generateSignature($data, $this->testApiKey);

        $this->assertEquals($hubSignature, $ourSignature);
    }
}
