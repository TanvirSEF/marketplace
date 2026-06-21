<?php

namespace App\Modules\Vendor\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PayoutSettingsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Only verified sellers can update payout settings
        $user = $this->user();
        return $user && $user->seller && $user->seller->is_approved;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $rules = [
            'payout_method' => ['required', Rule::in(['bank_transfer', 'paypal', 'stripe'])],
            'minimum_payout_amount' => ['required', 'numeric', 'min:10', 'max:10000'],
            'payout_schedule' => ['required', Rule::in(['manual', 'weekly', 'monthly'])],
            'tax_id' => ['nullable', 'string', 'max:100'],
            'tax_country' => ['nullable', 'string', 'max:2'],
        ];

        // Bank transfer specific rules
        if ($this->payout_method === 'bank_transfer') {
            $rules = array_merge($rules, [
                'bank_account_name' => ['required', 'string', 'max:255'],
                'bank_name' => ['required', 'string', 'max:255'],
                'bank_account_number' => ['required', 'string', 'max:50'],
                'bank_routing_number' => ['nullable', 'string', 'max:50'],
                'bank_swift_code' => ['nullable', 'string', 'max:20'],
                'bank_country' => ['required', 'string', 'max:2'],
            ]);
        }

        // PayPal specific rules
        if ($this->payout_method === 'paypal') {
            $rules = array_merge($rules, [
                'paypal_email' => ['required', 'email', 'max:255'],
            ]);
        }

        // Stripe specific rules (optional as it's usually handled via OAuth)
        if ($this->payout_method === 'stripe') {
            $rules = array_merge($rules, [
                'stripe_account_id' => ['nullable', 'string', 'max:255'],
            ]);
        }

        return $rules;
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'payout_method.required' => 'Please select a payout method.',
            'payout_method.in' => 'Please select a valid payout method.',
            'minimum_payout_amount.required' => 'Please enter a minimum payout amount.',
            'minimum_payout_amount.min' => 'Minimum payout amount must be at least $10.',
            'minimum_payout_amount.max' => 'Minimum payout amount cannot exceed $10,000.',
            'payout_schedule.required' => 'Please select a payout schedule.',
            'payout_schedule.in' => 'Please select a valid payout schedule.',
            'bank_account_name.required' => 'Account holder name is required for bank transfers.',
            'bank_name.required' => 'Bank name is required for bank transfers.',
            'bank_account_number.required' => 'Account number is required for bank transfers.',
            'bank_country.required' => 'Country is required for bank transfers.',
            'paypal_email.required' => 'PayPal email is required.',
            'paypal_email.email' => 'Please enter a valid email address.',
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        // Convert amount from dollars to cents if needed
        if ($this->has('minimum_payout_amount')) {
            $this->merge([
                'minimum_payout_amount' => (float) $this->minimum_payout_amount,
            ]);
        }
    }
}
