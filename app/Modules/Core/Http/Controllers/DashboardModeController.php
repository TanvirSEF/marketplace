<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;

class DashboardModeController extends Controller
{
    /**
     * Update the user's dashboard mode preference.
     * Returns redirect for Inertia requests, JSON for AJAX requests.
     */
    public function update(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'mode' => ['required', 'string', 'in:buyer,seller'],
        ]);

        // Store the mode preference in session
        $request->session()->put('dashboard_mode', $validated['mode']);

        // If Inertia request, redirect back to trigger page reload with new mode
        if ($request->header('X-Inertia')) {
            return redirect()->back();
        }

        // Return JSON for non-Inertia AJAX requests
        return response()->json([
            'success' => true,
            'mode' => $validated['mode'],
            'message' => 'Dashboard mode updated successfully.',
        ]);
    }

    /**
     * Get the current dashboard mode preference.
     */
    public function show(Request $request): JsonResponse
    {
        $mode = $request->session()->get('dashboard_mode', 'buyer');

        return response()->json([
            'success' => true,
            'mode' => $mode,
        ]);
    }
}
