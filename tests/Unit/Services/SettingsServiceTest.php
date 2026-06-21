<?php

namespace Tests\Unit\Services;

use App\Modules\Admin\Http\Controllers\SettingsController;
use Illuminate\Support\Facades\File;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class SettingsServiceTest extends TestCase
{
    protected string $envPath;
    protected string $envBackup;

    protected function setUp(): void
    {
        parent::setUp();

        // Create a temporary .env file for testing
        $this->envPath = base_path('.env.testing');
        $this->envBackup = File::exists($this->envPath) ? File::get($this->envPath) : '';

        // Create test .env content
        File::put($this->envPath, "APP_NAME=Test\nMAIL_HOST=smtp.example.com\nMAIL_PORT=587\n");
    }

    protected function tearDown(): void
    {
        // Restore original content
        if ($this->envBackup) {
            File::put($this->envPath, $this->envBackup);
        } else {
            File::delete($this->envPath);
        }

        parent::tearDown();
    }

    #[Test]
    public function maskKey_masks_long_keys_correctly(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'maskKey');
        $result = $reflection->invoke($controller, 'pk_test_abcdefghijklmnopqrstuvwxyz');

        $this->assertEquals('pk_t••••••••••••••••••••••••••wxyz', $result);
    }

    #[Test]
    public function maskKey_returns_empty_string_for_empty_key(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'maskKey');
        $result = $reflection->invoke($controller, '');

        $this->assertEquals('', $result);
    }

    #[Test]
    public function maskKey_fully_masks_short_keys(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'maskKey');

        $result = $reflection->invoke($controller, 'short');

        $this->assertEquals('•••••', $result);
    }

    #[Test]
    public function maskKey_handles_exactly_8_characters(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'maskKey');
        $result = $reflection->invoke($controller, 'exactly8');

        // 8 chars: all masked since length <= 8
        $this->assertEquals('••••••••', $result);
    }

    #[Test]
    public function maskKey_preserves_first_and_last_4_chars(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'maskKey');
        $result = $reflection->invoke($controller, 'abcdefghijklmnop');

        $this->assertEquals('abcd••••••••mnop', $result);
    }

    #[Test]
    public function escapeEnvValue_escapes_values_with_spaces(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'escapeEnvValue');
        $result = $reflection->invoke($controller, 'value with spaces');

        $this->assertEquals('"value with spaces"', $result);
    }

    #[Test]
    public function escapeEnvValue_escapes_values_with_hash(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'escapeEnvValue');
        $result = $reflection->invoke($controller, 'value#with#hash');

        $this->assertEquals('"value#with#hash"', $result);
    }

    #[Test]
    public function escapeEnvValue_escapes_values_with_equals(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'escapeEnvValue');
        $result = $reflection->invoke($controller, 'value=with=equals');

        $this->assertEquals('"value=with=equals"', $result);
    }

    #[Test]
    public function escapeEnvValue_does_not_escape_quotes(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'escapeEnvValue');
        // Values with quotes are NOT treated as special chars (only space, #, = are)
        $result = $reflection->invoke($controller, 'value"with"quotes');

        // Quotes are returned unchanged (not wrapped in quotes)
        $this->assertEquals('value"with"quotes', $result);
    }

    #[Test]
    public function escapeEnvValue_returns_simple_values_unchanged(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'escapeEnvValue');
        $result = $reflection->invoke($controller, 'simplevalue');

        $this->assertEquals('simplevalue', $result);
    }

    #[Test]
    public function escapeEnvValue_handles_empty_string(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'escapeEnvValue');
        $result = $reflection->invoke($controller, '');

        $this->assertEquals('', $result);
    }

    #[Test]
    public function maskKey_returns_empty_string_for_null_key(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'maskKey');
        // Test with empty string (what null config would return as empty string)
        $result = $reflection->invoke($controller, '');

        $this->assertEquals('', $result);
    }

    #[Test]
    public function maskKey_handles_single_character(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'maskKey');
        $result = $reflection->invoke($controller, 'a');

        $this->assertEquals('•', $result);
    }

    #[Test]
    public function maskKey_handles_two_characters(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'maskKey');
        $result = $reflection->invoke($controller, 'ab');

        $this->assertEquals('••', $result);
    }

    #[Test]
    public function maskKey_handles_nine_characters(): void
    {
        $controller = new SettingsController();
        $reflection = new \ReflectionMethod($controller, 'maskKey');
        $result = $reflection->invoke($controller, 'abcdefghi');

        // 9 chars: first 4 + (9-8=1) bullet + last 4 = abcd•fghi
        $this->assertEquals('abcd•fghi', $result);
    }
}
