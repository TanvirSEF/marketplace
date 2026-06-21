<?php

namespace App\Modules\Api\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class VerifyPurchaseRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Only approved sellers can verify purchases
        $user = $this->user();
        return $user && $user->seller && $user->seller->isApproved();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'code' => [
                'required',
                'string',
                'regex:/^[A-Fa-f0-9]{4}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{4}$/',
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
            'code.required' => 'Purchase code is required.',
            'code.regex' => 'Invalid purchase code format. Expected format: XXXX-XXXX-XXXX-XXXX',
        ];
    }

    /**
     * Get the purchase code from the request.
     */
    public function getPurchaseCode(): string
    {
        return strtoupper($this->input('code'));
    }
}
