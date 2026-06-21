<?php

namespace App\Modules\PaymentNode\Services;

use Illuminate\Support\Facades\Log;

class HmacService
{
    /**
     * Generate HMAC-SHA256 signature matching the Dev Pay hub implementation.
     * Sorts data by keys, JSON-encodes, then signs.
     */
    public function generateSignature(array $data, string $apiKey): string
    {
        ksort($data);

        return hash_hmac('sha256', json_encode($data), $apiKey);
    }

    /**
     * Validate an incoming HMAC signature using timing-safe comparison.
     */
    public function validateSignature(string $providedSignature, array $data, string $apiKey): bool
    {
        $expected = $this->generateSignature($data, $apiKey);
        $isValid = hash_equals($expected, $providedSignature);

        if (!$isValid) {
            try {
                Log::warning('Dev Node: HMAC signature validation failed', [
                    'provided' => substr($providedSignature, 0, 8) . '...',
                    'expected' => substr($expected, 0, 8) . '...',
                ]);
            } catch (\Throwable $e) {
                // Log facade not available (e.g. in unit tests without Laravel bootstrap)
            }
        }

        return $isValid;
    }

    /**
     * Validate HMAC signature against raw request body.
     * Avoids mismatches caused by global middleware (TrimStrings, ConvertEmptyStringsToNull)
     * that modify $request->all() before route middleware runs.
     */
    public function validateSignatureForRawBody(string $signature, string $rawBody, string $apiKey): bool
    {
        $data = json_decode($rawBody, true);

        if (!is_array($data)) {
            return false;
        }

        ksort($data);
        $expected = hash_hmac('sha256', json_encode($data), $apiKey);

        return hash_equals($expected, $signature);
    }

    /**
     * Generate a signed payload for outgoing requests to the hub.
     * Returns the sorted data and its HMAC signature.
     */
    public function generateSignedPayload(array $data, string $apiKey): array
    {
        ksort($data);
        $json = json_encode($data);

        return [
            'data' => $data,
            'json' => $json,
            'signature' => hash_hmac('sha256', $json, $apiKey),
        ];
    }
}
