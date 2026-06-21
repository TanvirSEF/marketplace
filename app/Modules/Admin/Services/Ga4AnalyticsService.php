<?php

namespace App\Modules\Admin\Services;

use App\Modules\Admin\Contracts\Ga4AnalyticsServiceInterface;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Spatie\Analytics\Analytics;
use Spatie\Analytics\OrderBy;
use Spatie\Analytics\Period;

class Ga4AnalyticsService implements Ga4AnalyticsServiceInterface
{
    public function isConfigured(): bool
    {
        $propertyId = config('analytics.property_id');
        $credentialsPath = config('analytics.service_account_credentials_json');

        return ! empty($propertyId) && file_exists($credentialsPath);
    }

    private function getAnalytics(): Analytics
    {
        return app('laravel-analytics');
    }

    public function getVisitorMetrics(int $days = 30): array
    {
        return Cache::remember("ga4.visitor_metrics.{$days}", 3600, function () use ($days) {
            try {
                $data = $this->getAnalytics()->fetchTotalVisitorsAndPageViews(
                    Period::days($days),
                    $days + 10,
                );

                return [
                    'total_visitors' => $data->sum('activeUsers'),
                    'total_page_views' => $data->sum('screenPageViews'),
                    'days' => $days,
                ];
            } catch (\Exception $e) {
                Log::warning('GA4 visitor metrics failed: '.$e->getMessage());

                return [
                    'total_visitors' => 0,
                    'total_page_views' => 0,
                    'days' => $days,
                    'error' => 'Unable to fetch visitor data.',
                ];
            }
        });
    }

    public function getTopPages(int $days = 30, int $limit = 10): array
    {
        return Cache::remember("ga4.top_pages.{$days}.{$limit}", 3600, function () use ($days, $limit) {
            try {
                $response = $this->getAnalytics()->get(
                    Period::days($days),
                    ['activeUsers', 'screenPageViews'],
                    ['pageTitle', 'fullPageUrl'],
                    $limit,
                    [OrderBy::metric('screenPageViews', true)],
                );

                return collect($response)
                    ->map(fn ($page) => [
                        'url' => $page['fullPageUrl'] ?? '',
                        'page_title' => $page['pageTitle'] ?? '',
                        'page_views' => (int) ($page['screenPageViews'] ?? 0),
                        'visitors' => (int) ($page['activeUsers'] ?? 0),
                    ])
                    ->values()
                    ->toArray();
            } catch (\Exception $e) {
                Log::warning('GA4 top pages failed: '.$e->getMessage());

                return [];
            }
        });
    }

    public function getTrafficSources(int $days = 30, int $limit = 10): array
    {
        return Cache::remember("ga4.traffic_sources.{$days}.{$limit}", 3600, function () use ($days, $limit) {
            try {
                $response = $this->getAnalytics()->get(
                    Period::days($days),
                    ['activeUsers', 'screenPageViews'],
                    ['pageReferrer'],
                    $limit,
                    [OrderBy::metric('activeUsers', true)],
                );

                return collect($response)
                    ->map(fn ($referrer) => [
                        'source' => $referrer['pageReferrer'] ?? 'Direct',
                        'visitors' => (int) ($referrer['activeUsers'] ?? 0),
                        'page_views' => (int) ($referrer['screenPageViews'] ?? 0),
                    ])
                    ->values()
                    ->toArray();
            } catch (\Exception $e) {
                Log::warning('GA4 traffic sources failed: '.$e->getMessage());

                return [];
            }
        });
    }

    public function getVisitorsAndPageViews(int $days = 30): array
    {
        return Cache::remember("ga4.visitors_pageviews.{$days}", 3600, function () use ($days) {
            try {
                return $this->getAnalytics()
                    ->fetchTotalVisitorsAndPageViews(Period::days($days), $days + 10)
                    ->map(fn ($row) => [
                        'date' => $row['date']->format('Y-m-d'),
                        'visitors' => (int) ($row['activeUsers'] ?? 0),
                        'page_views' => (int) ($row['screenPageViews'] ?? 0),
                    ])
                    ->values()
                    ->toArray();
            } catch (\Exception $e) {
                Log::warning('GA4 visitors/pageviews failed: '.$e->getMessage());

                return [];
            }
        });
    }

    public function getDeviceCategories(int $days = 30): array
    {
        return Cache::remember("ga4.device_categories.{$days}", 3600, function () use ($days) {
            try {
                $response = $this->getAnalytics()->get(
                    Period::days($days),
                    ['activeUsers'],
                    ['deviceCategory'],
                    10,
                    [OrderBy::metric('activeUsers', true)],
                );

                return collect($response)
                    ->map(fn ($row) => [
                        'device' => $row['deviceCategory'] ?? 'Unknown',
                        'visitors' => (int) ($row['activeUsers'] ?? 0),
                    ])
                    ->values()
                    ->toArray();
            } catch (\Exception $e) {
                Log::warning('GA4 device categories failed: '.$e->getMessage());

                return [];
            }
        });
    }

    public function getTopCountries(int $days = 30, int $limit = 10): array
    {
        return Cache::remember("ga4.top_countries.{$days}.{$limit}", 3600, function () use ($days, $limit) {
            try {
                $response = $this->getAnalytics()->get(
                    Period::days($days),
                    ['activeUsers'],
                    ['country'],
                    $limit,
                    [OrderBy::metric('activeUsers', true)],
                );

                return collect($response)
                    ->map(fn ($row) => [
                        'country' => $row['country'] ?? 'Unknown',
                        'visitors' => (int) ($row['activeUsers'] ?? 0),
                    ])
                    ->values()
                    ->toArray();
            } catch (\Exception $e) {
                Log::warning('GA4 top countries failed: '.$e->getMessage());

                return [];
            }
        });
    }
}
