<?php

namespace App\Modules\PaymentNode\Http\Middleware;

use App\Modules\PaymentNode\Services\HmacService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class VerifyDevNodeSignature
{
    public function __construct(private readonly HmacService $hmacService) {}

    /**
     * Verify the HMAC signature on incoming requests from the Dev Pay hub.
     * The hub sends: X-Dev-Signature header containing HMAC-SHA256 of the sorted JSON payload.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $signature = $request->header(config('devnode.hmac_header', 'X-Dev-Signature'));

        if (!$signature) {
            Log::warning('Dev Node: Request missing HMAC signature', [
                'ip' => $request->ip(),
                'path' => $request->path(),
            ]);

            return response()->json([
                'success' => false,
                'error' => 'Signature required',
            ], 401);
        }

        $apiKey = config('devnode.api_key');

        if (!$apiKey) {
            Log::error('Dev Node: DEVNODE_API_KEY is not configured');
            return response()->json([
                'success' => false,
                'error' => 'Node not configured',
            ], 500);
        }

        // Use raw body for POST/PUT/PATCH to avoid mismatches caused by
        // global middleware (TrimStrings, ConvertEmptyStringsToNull) that
        // modify $request->all() before this route middleware runs.
        if ($request->isMethod('POST') || $request->isMethod('PUT') || $request->isMethod('PATCH')) {
            $isValid = $this->hmacService->validateSignatureForRawBody(
                $signature, $request->getContent(), $apiKey
            );
        } else {
            $isValid = $this->hmacService->validateSignature($signature, $request->all(), $apiKey);
        }

        if (!$isValid) {
            return response()->json([
                'success' => false,
                'error' => 'Invalid signature',
            ], 401);
        }

        return $next($request);
    }
}
