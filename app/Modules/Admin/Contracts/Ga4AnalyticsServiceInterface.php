<?php

namespace App\Modules\Admin\Contracts;

interface Ga4AnalyticsServiceInterface
{
    public function isConfigured(): bool;

    public function getVisitorMetrics(int $days = 30): array;

    public function getTopPages(int $days = 30, int $limit = 10): array;

    public function getTrafficSources(int $days = 30, int $limit = 10): array;

    public function getVisitorsAndPageViews(int $days = 30): array;

    public function getDeviceCategories(int $days = 30): array;

    public function getTopCountries(int $days = 30, int $limit = 10): array;
}
