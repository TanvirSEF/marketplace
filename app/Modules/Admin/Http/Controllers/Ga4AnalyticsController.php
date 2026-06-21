<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Contracts\Ga4AnalyticsServiceInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class Ga4AnalyticsController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('admin/analytics', [
            'is_configured' => $this->isConfigured(),
        ]);
    }

    public function summary(Request $request): JsonResponse
    {
        $days = (int) $request->get('days', 30);
        $days = in_array($days, [7, 30, 90]) ? $days : 30;

        if (! $this->isConfigured()) {
            return response()->json([
                'configured' => false,
                'message' => 'Google Analytics is not configured.',
            ], 200);
        }

        try {
            $ga4Service = app(Ga4AnalyticsServiceInterface::class);
        } catch (\Throwable $e) {
            return response()->json([
                'configured' => false,
                'message' => 'Google Analytics service could not be initialized: '.$e->getMessage(),
            ], 200);
        }

        return response()->json([
            'configured' => true,
            'metrics' => $ga4Service->getVisitorMetrics($days),
            'visitors_and_pageviews' => $ga4Service->getVisitorsAndPageViews($days),
            'top_pages' => $ga4Service->getTopPages($days),
            'traffic_sources' => $ga4Service->getTrafficSources($days),
            'devices' => $ga4Service->getDeviceCategories($days),
            'countries' => $ga4Service->getTopCountries($days),
        ]);
    }

    private function isConfigured(): bool
    {
        $propertyId = config('analytics.property_id');
        $credentialsPath = config('analytics.service_account_credentials_json');

        return ! empty($propertyId) && file_exists($credentialsPath);
    }
}
