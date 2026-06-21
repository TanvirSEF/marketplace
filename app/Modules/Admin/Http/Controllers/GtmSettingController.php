<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GtmSettingController extends Controller
{
    public function show(): JsonResponse
    {
        $gtmId = Setting::get('gtm_container_id', '');

        return response()->json([
            'gtm_container_id' => $gtmId,
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'gtm_container_id' => 'nullable|string|max:50|regex:/^GTM-[A-Z0-9]+$/',
        ]);

        Setting::set('gtm_container_id', $validated['gtm_container_id'] ?? '');

        return response()->json([
            'success' => true,
            'message' => 'GTM container ID updated successfully.',
            'gtm_container_id' => $validated['gtm_container_id'] ?? '',
        ]);
    }
}
