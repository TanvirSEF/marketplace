<?php

namespace App\Modules\Api\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Activate License Request
 * 
 * Validates license activation requests from software applications.
 * This form request ensures that license keys are properly formatted
 * and that optional domain parameters meet requirements.
 * 
 * @see \App\Modules\Api\Http\Controllers\LicenseActivationController
 */
class ActivateLicenseRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     * 
     * License activation is publicly accessible (no authentication required)
     * because the license key itself serves as the authentication token.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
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
                'regex:/^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z]{2,}$/',
            ],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'license_key.required' => 'License key is required.',
            'license_key.size' => 'Invalid license key length. Expected 35 characters.',
            'license_key.regex' => 'Invalid license key format. Expected format: XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX',
            'domain.max' => 'Domain cannot exceed 255 characters.',
            'domain.regex' => 'Invalid domain format. Please provide a valid domain (e.g., example.com).',
        ];
    }

    /**
     * Get the license key from the request (normalized to uppercase).
     */
    public function getLicenseKey(): string
    {
        return strtoupper($this->input('license_key'));
    }

    /**
     * Get the domain from the request (normalized to lowercase).
     */
    public function getDomain(): ?string
    {
        $domain = $this->input('domain');
        
        return $domain ? strtolower(trim($domain)) : null;
    }

    /**
     * Get the client IP address.
     */
    public function getClientIp(): string
    {
        return $this->ip();
    }

    /**
     * Get the user agent from the request.
     */
    public function getUserAgent(): ?string
    {
        return $this->userAgent();
    }
}
