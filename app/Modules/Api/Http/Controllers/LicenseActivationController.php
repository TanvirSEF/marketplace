<?php

namespace App\Modules\Api\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Api\Contracts\LicenseActivationServiceInterface;
use App\Modules\Api\Http\Requests\ActivateLicenseRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * License Activation Controller
 * 
 * Handles license activation API endpoints for software applications.
 * This controller provides endpoints for:
 * - Activating license keys
 * - Deactivating licenses for specific domains
 * - Checking activation status
 * 
 * ## Integration Guide for Sellers
 * 
 * ### Activate a License
 * ```
 * POST /api/v1/license/activate
 * Content-Type: application/json
 * 
 * {
 *     "license_key": "5A6A4992-F2BD1622-377C2C38-0C99C8E6",
 *     "domain": "example.com" // optional
 * }
 * ```
 * 
 * Response (200):
 * ```json
 * {
 *     "success": true,
 *     "data": {
 *         "license_key": "5A6A4992-F2BD1622-377C2C38-0C99C8E6",
 *         "license_type": "regular",
 *         "product": {"id": 1, "name": "Product", "version": "1.0"},
 *         "activation": {"id": 1, "domain": "example.com", "activated_at": "..."},
 *         "activations": {"current": 1, "max": 3, "remaining": 2}
 *     }
 * }
 * ```
 * 
 * ### Error Responses
 * - 404: License key not found
 * - 403: License refunded or order incomplete
 * - 409: Activation limit reached
 * - 422: Validation error
 * 
 * @see \App\Modules\Api\Services\LicenseActivationService
 * @see \App\Modules\Api\Http\Requests\ActivateLicenseRequest
 */
class LicenseActivationController extends Controller
{
    /**
     * Create a new controller instance.
     */
    public function __construct(
        protected LicenseActivationServiceInterface $service
    ) {}

    /**
     * Activate a license key.
     * 
     * @param ActivateLicenseRequest $request
     * @return JsonResponse
     */
    public function activate(ActivateLicenseRequest $request): JsonResponse
    {
        $result = $this->service->activateLicense(
            $request->getLicenseKey(),
            $request->getDomain(),
            $request->getClientIp(),
            $request->getUserAgent()
        );

        if (!$result['success']) {
            return response()->json([
                'success' => false,
                'error' => $result['error'],
            ], $result['code']);
        }

        return response()->json([
            'success' => true,
            'data' => $result['data'],
        ], 200);
    }

    /**
     * Deactivate a license for a specific domain.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function deactivate(Request $request): JsonResponse
    {
        $request->validate([
            'license_key' => [
                'required',
                'string',
                'size:35',
                'regex:/^[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}$/',
            ],
            'domain' => [
                'required',
                'string',
                'max:255',
            ],
        ], [
            'license_key.required' => 'License key is required.',
            'license_key.size' => 'Invalid license key length.',
            'license_key.regex' => 'Invalid license key format.',
            'domain.required' => 'Domain is required for deactivation.',
        ]);

        $result = $this->service->deactivateLicense(
            strtoupper($request->input('license_key')),
            strtolower($request->input('domain'))
        );

        if (!$result['success']) {
            return response()->json([
                'success' => false,
                'error' => $result['error'],
            ], $result['code']);
        }

        return response()->json([
            'success' => true,
            'data' => $result['data'],
        ], 200);
    }

    /**
     * Get activation status for a license.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function status(Request $request): JsonResponse
    {
        $request->validate([
            'license_key' => [
                'required',
                'string',
                'size:35',
                'regex:/^[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}$/',
            ],
        ], [
            'license_key.required' => 'License key is required.',
            'license_key.size' => 'Invalid license key length.',
            'license_key.regex' => 'Invalid license key format.',
        ]);

        $result = $this->service->getActivationStatus(
            strtoupper($request->input('license_key'))
        );

        if (!$result['success']) {
            return response()->json([
                'success' => false,
                'error' => $result['error'],
            ], $result['code']);
        }

        return response()->json([
            'success' => true,
            'data' => $result['data'],
        ], 200);
    }

    /**
     * Check if a license can be activated.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function check(Request $request): JsonResponse
    {
        $request->validate([
            'license_key' => [
                'required',
                'string',
                'size:35',
                'regex:/^[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}$/',
            ],
            'domain' => [
                'nullable',
                'string',
                'max:255',
            ],
        ], [
            'license_key.required' => 'License key is required.',
            'license_key.size' => 'Invalid license key length.',
            'license_key.regex' => 'Invalid license key format.',
        ]);

        $result = $this->service->canActivate(
            strtoupper($request->input('license_key')),
            $request->input('domain') ? strtolower($request->input('domain')) : null
        );

        return response()->json([
            'can_activate' => $result['can_activate'],
            'reason' => $result['reason'] ?? null,
            'remaining' => $result['remaining'] ?? null,
        ], 200);
    }
}
