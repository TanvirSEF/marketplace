<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    /**
     * Show the settings configuration page.
     */
    public function index(Request $request): Response
    {
        // Get current configuration values (without exposing sensitive data)
        $stripeMode = config('services.stripe.mode', 'test');

        $settings = [
            'smtp' => [
                'host' => config('mail.mailers.smtp.host', ''),
                'port' => config('mail.mailers.smtp.port', 587),
                'username' => config('mail.mailers.smtp.username', ''),
                'encryption' => config('mail.mailers.smtp.encryption', 'tls'),
                'from_address' => config('mail.from.address', ''),
                'from_name' => config('mail.from.name', ''),
            ],
            'payment' => [
                'stripe_mode' => $stripeMode,
                // Stripe enable/disable
                'stripe_enabled' => env('STRIPE_ENABLED', true),
                // Live keys
                'stripe_live_public_key' => $this->maskKey(config('services.stripe.live.key', '')),
                'stripe_live_secret_key' => $this->maskKey(config('services.stripe.live.secret', '')),
                'stripe_live_webhook_secret' => $this->maskKey(config('services.stripe.live.webhook_secret', '')),
                // Test keys
                'stripe_test_public_key' => $this->maskKey(config('services.stripe.test.key', '')),
                'stripe_test_secret_key' => $this->maskKey(config('services.stripe.test.secret', '')),
                'stripe_test_webhook_secret' => $this->maskKey(config('services.stripe.test.webhook_secret', '')),
                // Legacy keys (for backward compatibility)
                'stripe_public_key' => $this->maskKey(config('services.stripe.key', '')),
                'stripe_secret_key' => $this->maskKey(config('services.stripe.secret', '')),
                'stripe_webhook_secret' => $this->maskKey(config('services.stripe.webhook_secret', '')),
                'currency' => config('marketplace.currency', 'USD'),
                'platform_fee_percent' => config('marketplace.platform_fee_percent', 15),
                // Wompi gateway
                'wompi_enabled' => env('WOMPI_ENABLED', false),
                'wompi_mode' => config('services.wompi.mode', 'test'),
                'wompi_public_key' => $this->maskKey(config('services.wompi.public_key', '')),
                'wompi_private_key' => $this->maskKey(config('services.wompi.private_key', '')),
                'wompi_webhook_secret' => $this->maskKey(config('services.wompi.webhook_secret', '')),
                'wompi_integrity_secret' => $this->maskKey(config('services.wompi.integrity_secret', '')),
            ],
        ];

        return Inertia::render('admin/settings', [
            'settings' => $settings,
            'gtm_container_id' => Setting::get('gtm_container_id', ''),
        ]);
    }

    /**
     * Update the SMTP configuration.
     */
    public function updateSmtp(Request $request): \Illuminate\Http\JsonResponse
    {
        $validated = $request->validate([
            'host' => 'required|string|max:255',
            'port' => 'required|integer|min:1|max:65535',
            'username' => 'required|string|max:255',
            'password' => 'nullable|string|max:255',
            'encryption' => 'required|string|in:tls,ssl,null',
            'from_address' => 'required|email|max:255',
            'from_name' => 'required|string|max:255',
        ]);

        try {
            $this->updateEnvFile([
                'MAIL_HOST' => $validated['host'],
                'MAIL_PORT' => $validated['port'],
                'MAIL_USERNAME' => $validated['username'],
                'MAIL_FROM_ADDRESS' => $validated['from_address'],
                'MAIL_FROM_NAME' => $validated['from_name'],
                'MAIL_ENCRYPTION' => $validated['encryption'] === 'null' ? '' : $validated['encryption'],
            ]);

            // Only update password if provided
            if (! empty($validated['password'])) {
                $this->updateEnvFile(['MAIL_PASSWORD' => $validated['password']]);
            }

            // Clear config cache
            Artisan::call('config:clear');

            return response()->json([
                'success' => true,
                'message' => 'SMTP settings updated successfully.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update SMTP settings: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update the payment gateway configuration.
     */
    public function updatePayment(Request $request): \Illuminate\Http\JsonResponse
    {
        $validated = $request->validate([
            'stripe_mode' => 'required|string|in:live,test',
            'stripe_enabled' => 'required|boolean',
            // Stripe Live keys
            'stripe_live_public_key' => 'nullable|string|max:255',
            'stripe_live_secret_key' => 'nullable|string|max:255',
            'stripe_live_webhook_secret' => 'nullable|string|max:255',
            // Stripe Test keys
            'stripe_test_public_key' => 'nullable|string|max:255',
            'stripe_test_secret_key' => 'nullable|string|max:255',
            'stripe_test_webhook_secret' => 'nullable|string|max:255',
            'currency' => 'required|string|size:3',
            'platform_fee_percent' => 'required|numeric|min:0|max:100',
            // Wompi settings
            'wompi_enabled' => 'required|boolean',
            'wompi_mode' => 'required|string|in:test,production',
            'wompi_public_key' => 'nullable|string|max:255',
            'wompi_private_key' => 'nullable|string|max:255',
            'wompi_webhook_secret' => 'nullable|string|max:255',
        ]);

        try {
            $updates = [
                'STRIPE_MODE' => $validated['stripe_mode'],
                'STRIPE_ENABLED' => $validated['stripe_enabled'] ? 'true' : 'false',
                'MARKETPLACE_CURRENCY' => $validated['currency'],
                'MARKETPLACE_PLATFORM_FEE_PERCENT' => $validated['platform_fee_percent'],
                // Wompi settings
                'WOMPI_ENABLED' => $validated['wompi_enabled'] ? 'true' : 'false',
                'WOMPI_MODE' => $validated['wompi_mode'],
            ];

            // Update Stripe live keys if provided (not masked)
            if (! empty($validated['stripe_live_public_key']) && ! str_starts_with($validated['stripe_live_public_key'], '•')) {
                $updates['STRIPE_LIVE_KEY'] = $validated['stripe_live_public_key'];
            }
            if (! empty($validated['stripe_live_secret_key']) && ! str_starts_with($validated['stripe_live_secret_key'], '•')) {
                $updates['STRIPE_LIVE_SECRET'] = $validated['stripe_live_secret_key'];
            }
            if (! empty($validated['stripe_live_webhook_secret']) && ! str_starts_with($validated['stripe_live_webhook_secret'], '•')) {
                $updates['STRIPE_LIVE_WEBHOOK_SECRET'] = $validated['stripe_live_webhook_secret'];
            }

            // Update Stripe test keys if provided (not masked)
            if (! empty($validated['stripe_test_public_key']) && ! str_starts_with($validated['stripe_test_public_key'], '•')) {
                $updates['STRIPE_TEST_KEY'] = $validated['stripe_test_public_key'];
            }
            if (! empty($validated['stripe_test_secret_key']) && ! str_starts_with($validated['stripe_test_secret_key'], '•')) {
                $updates['STRIPE_TEST_SECRET'] = $validated['stripe_test_secret_key'];
            }
            if (! empty($validated['stripe_test_webhook_secret']) && ! str_starts_with($validated['stripe_test_webhook_secret'], '•')) {
                $updates['STRIPE_TEST_WEBHOOK_SECRET'] = $validated['stripe_test_webhook_secret'];
            }

            // Update Wompi keys if provided (not masked)
            if (! empty($validated['wompi_public_key']) && ! str_starts_with($validated['wompi_public_key'], '•')) {
                $updates['WOMPI_PUBLIC_KEY'] = $validated['wompi_public_key'];
            }
            if (! empty($validated['wompi_private_key']) && ! str_starts_with($validated['wompi_private_key'], '•')) {
                $updates['WOMPI_PRIVATE_KEY'] = $validated['wompi_private_key'];
            }
            if (! empty($validated['wompi_webhook_secret']) && ! str_starts_with($validated['wompi_webhook_secret'], '•')) {
                $updates['WOMPI_WEBHOOK_SECRET'] = $validated['wompi_webhook_secret'];
            }

            $this->updateEnvFile($updates);

            // Clear config cache
            Artisan::call('config:clear');

            return response()->json([
                'success' => true,
                'message' => 'Payment settings updated successfully.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update payment settings: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Test SMTP connection.
     */
    public function testSmtp(Request $request): \Illuminate\Http\JsonResponse
    {
        try {
            $transport = new \Symfony\Component\Mailer\Transport\Smtp\EsmtpTransport(
                config('mail.mailers.smtp.host'),
                config('mail.mailers.smtp.port'),
                config('mail.mailers.smtp.encryption') === 'tls'
            );

            $transport->setUsername(config('mail.mailers.smtp.username'));
            $transport->setPassword(config('mail.mailers.smtp.password'));

            $transport->start();
            $transport->stop();

            return response()->json([
                'success' => true,
                'message' => 'SMTP connection successful.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'SMTP connection failed: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Mask sensitive key for display.
     */
    private function maskKey(string $key): string
    {
        if (empty($key)) {
            return '';
        }

        $length = strlen($key);
        if ($length <= 8) {
            return str_repeat('•', $length);
        }

        return substr($key, 0, 4).str_repeat('•', $length - 8).substr($key, -4);
    }

    /**
     * Update values in the .env file.
     */
    private function updateEnvFile(array $values): void
    {
        $envPath = base_path('.env');

        if (! File::exists($envPath)) {
            throw new \Exception('.env file not found.');
        }

        $envContent = File::get($envPath);

        foreach ($values as $key => $value) {
            $pattern = '/^'.preg_quote($key).'=.*/m';
            $line = $key.'='.$this->escapeEnvValue($value);

            if (preg_match($pattern, $envContent)) {
                $envContent = preg_replace($pattern, $line, $envContent);
            } else {
                $envContent .= "\n".$line;
            }
        }

        File::put($envPath, $envContent);
    }

    /**
     * Escape special characters in env value.
     */
    private function escapeEnvValue(string $value): string
    {
        if (str_contains($value, ' ') || str_contains($value, '#') || str_contains($value, '=')) {
            return '"'.str_replace('"', '\\"', $value).'"';
        }

        return $value;
    }
}
