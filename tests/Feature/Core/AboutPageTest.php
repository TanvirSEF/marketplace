<?php

namespace Tests\Feature\Core;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AboutPageTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test that the about page is accessible.
     */
    public function test_about_page_is_accessible(): void
    {
        $response = $this->get(route('about'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('about')
            ->has('stats')
            ->where('stats.products', 0)
            ->where('stats.creators', 0)
            ->where('stats.customers', 0)
            ->where('stats.countries', 180)
            ->where('stats.itemsSold', 0)
        );
    }

    /**
     * Test that the about page displays platform statistics with correct types.
     */
    public function test_about_page_displays_platform_statistics(): void
    {
        $response = $this->get(route('about'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('about')
            ->where('stats.products', fn ($value) => is_int($value))
            ->where('stats.creators', fn ($value) => is_int($value))
            ->where('stats.customers', fn ($value) => is_int($value))
            ->where('stats.countries', fn ($value) => is_int($value))
            ->where('stats.totalEarnings', fn ($value) => is_string($value))
            ->where('stats.itemsSold', fn ($value) => is_int($value))
        );
    }
}
