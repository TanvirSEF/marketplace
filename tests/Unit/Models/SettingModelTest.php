<?php

namespace Tests\Unit\Models;

use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class SettingModelTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function can_set_and_get_a_value(): void
    {
        Setting::set('test_key', 'test_value');

        $this->assertEquals('test_value', Setting::get('test_key'));
    }

    #[Test]
    public function get_returns_default_when_key_not_found(): void
    {
        $this->assertNull(Setting::get('nonexistent_key'));
        $this->assertEquals('default', Setting::get('nonexistent_key', 'default'));
    }

    #[Test]
    public function can_set_null_value(): void
    {
        Setting::set('null_key', 'initial');
        Setting::set('null_key', null);

        $this->assertEquals('', Setting::get('null_key'));
    }

    #[Test]
    public function can_overwrite_existing_value(): void
    {
        Setting::set('overwrite_key', 'first');
        Setting::set('overwrite_key', 'second');

        $this->assertEquals('second', Setting::get('overwrite_key'));
    }

    #[Test]
    public function value_is_cached(): void
    {
        Setting::set('cache_key', 'cached_value');

        $this->assertTrue(Cache::has('setting.cache_key'));

        $this->assertEquals('cached_value', Setting::get('cache_key'));
    }

    #[Test]
    public function cache_is_cleared_on_set(): void
    {
        Setting::set('cache_clear_key', 'first');
        $this->assertTrue(Cache::has('setting.cache_clear_key'));

        Setting::set('cache_clear_key', 'second');

        $this->assertEquals('second', Setting::get('cache_clear_key'));
    }

    #[Test]
    public function fillable_attributes_are_correct(): void
    {
        $setting = new Setting;

        $this->assertEquals(['key', 'value'], $setting->getFillable());
    }

    #[Test]
    public function gtm_container_id_can_be_stored_and_retrieved(): void
    {
        Setting::set('gtm_container_id', 'GTM-TEST123');

        $this->assertEquals('GTM-TEST123', Setting::get('gtm_container_id'));
    }

    #[Test]
    public function multiple_settings_coexist(): void
    {
        Setting::set('key_a', 'value_a');
        Setting::set('key_b', 'value_b');

        $this->assertEquals('value_a', Setting::get('key_a'));
        $this->assertEquals('value_b', Setting::get('key_b'));
    }
}
