<?php

namespace Tests\Unit\Services;

use App\Modules\Order\Services\StripeService;
use Tests\TestCase;

class StripeServiceValidationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
    }

    protected function tearDown(): void
    {
        parent::tearDown();
    }

    public function test_stripe_service_throws_exception_when_secret_key_is_missing(): void
    {
        config(['services.stripe.secret' => '']);
        config(['services.stripe.key' => 'pk_test_valid_key']);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Stripe secret key is not configured');

        new StripeService();
    }

    public function test_stripe_service_throws_exception_when_publishable_key_is_missing(): void
    {
        config(['services.stripe.secret' => 'sk_test_valid_key']);
        config(['services.stripe.key' => '']);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Stripe publishable key is not configured');

        new StripeService();
    }

    public function test_stripe_service_throws_exception_when_secret_key_is_placeholder(): void
    {
        config(['services.stripe.secret' => 'sk_test_your_secret_key']);
        config(['services.stripe.key' => 'pk_test_valid_key']);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Stripe secret key is using a placeholder value');

        new StripeService();
    }

    public function test_stripe_service_throws_exception_when_publishable_key_is_placeholder(): void
    {
        config(['services.stripe.secret' => 'sk_test_valid_key_12345']);
        config(['services.stripe.key' => 'pk_test_your_publishable_key']);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Stripe publishable key is using a placeholder value');

        new StripeService();
    }

    public function test_stripe_service_throws_exception_when_secret_key_has_invalid_format(): void
    {
        config(['services.stripe.secret' => 'invalid_secret_key']);
        config(['services.stripe.key' => 'pk_test_valid_key']);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Stripe secret key has an invalid format');

        new StripeService();
    }

    public function test_stripe_service_throws_exception_when_publishable_key_has_invalid_format(): void
    {
        config(['services.stripe.secret' => 'sk_test_valid_key_12345']);
        config(['services.stripe.key' => 'invalid_key']);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Stripe publishable key has an invalid format');

        new StripeService();
    }

    public function test_stripe_service_accepts_test_keys(): void
    {
        config(['services.stripe.secret' => 'sk_test_51234567890abcdefghijk']);
        config(['services.stripe.key' => 'pk_test_51234567890abcdefghijk']);
        config(['services.stripe.webhook_secret' => 'whsec_test_12345']);

        // Should not throw exception
        $service = new StripeService();
        $this->assertInstanceOf(StripeService::class, $service);
    }

    public function test_stripe_service_accepts_live_keys(): void
    {
        config(['services.stripe.secret' => 'sk_live_51234567890abcdefghijk']);
        config(['services.stripe.key' => 'pk_live_51234567890abcdefghijk']);
        config(['services.stripe.webhook_secret' => 'whsec_live_12345']);

        // Should not throw exception
        $service = new StripeService();
        $this->assertInstanceOf(StripeService::class, $service);
    }
}
