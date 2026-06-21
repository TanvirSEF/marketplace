<?php

namespace App\Modules\Api\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Vendor\Models\SellerProfile;
use App\Modules\User\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Sanctum\PersonalAccessToken;

class ApiTokenController extends Controller
{
    /**
     * Get all API tokens for the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $tokens = $request->user()
            ->tokens()
            ->where('name', 'like', 'api-%')
            ->orWhere('abilities', 'like', '%verify-purchase%')
            ->get()
            ->map(function ($token) {
                return [
                    'id' => $token->id,
                    'name' => $token->name,
                    'abilities' => $token->abilities,
                    'last_used_at' => $token->last_used_at?->toIso8601String(),
                    'created_at' => $token->created_at->toIso8601String(),
                    'expires_at' => $token->expires_at?->toIso8601String(),
                ];
            });

        return response()->json([
            'success' => true,
            'tokens' => $tokens,
        ]);
    }

    /**
     * Create a new API token.
     */
    public function store(Request $request): RedirectResponse
    {
        // Only approved sellers can create API tokens
        $user = $request->user();
        $sellerProfile = SellerProfile::where('user_id', $user->id)->first();

        if (!$sellerProfile || !$sellerProfile->isApproved()) {
            return redirect()->route('settings.api-tokens')->with('error', 'Only approved sellers can create API tokens.');
        }

        $validator = Validator::make($request->all(), [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('personal_access_tokens', 'name')->where(function ($query) use ($user) {
                    return $query->where('tokenable_id', $user->id);
                }),
            ],
            'abilities' => ['sometimes', 'array'],
            'abilities.*' => ['string', 'in:verify-purchase'],
        ]);

        if ($validator->fails()) {
            return redirect()->route('settings.api-tokens')
                ->withErrors($validator->errors())
                ->withInput();
        }

        // Create token with verification abilities
        $abilities = $request->input('abilities', ['verify-purchase']);
        $tokenName = 'api-' . $request->input('name');

        $plainTextToken = $user->createToken($tokenName, $abilities)->plainTextToken;

        return redirect()->route('settings.api-tokens')->with([
            'success' => 'API token created successfully.',
            'token' => $plainTextToken,
        ]);
    }

    /**
     * Delete an API token.
     */
    public function destroy(Request $request, int $tokenId): RedirectResponse
    {
        $token = $request->user()->tokens()->find($tokenId);

        if (!$token) {
            return redirect()->route('settings.api-tokens')->with('error', 'Token not found.');
        }

        $token->delete();

        return redirect()->route('settings.api-tokens')->with('success', 'API token deleted successfully.');
    }

    /**
     * Get the tokens page for Inertia.
     */
    public function page(Request $request)
    {
        $tokens = $request->user()
            ->tokens()
            ->where(function ($query) {
                $query->where('name', 'like', 'api-%')
                    ->orWhere('abilities', 'like', '%verify-purchase%');
            })
            ->get()
            ->map(function ($token) {
                return [
                    'id' => $token->id,
                    'name' => str_replace('api-', '', $token->name),
                    'token' => '***' . substr($token->token, -6),
                    'abilities' => $token->abilities,
                    'last_used_at' => $token->last_used_at?->toIso8601String(),
                    'created_at' => $token->created_at->toIso8601String(),
                    'expires_at' => $token->expires_at?->toIso8601String(),
                ];
            });

        return inertia('settings/api-tokens', [
            'tokens' => $tokens,
        ]);
    }
}
