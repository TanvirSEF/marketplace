<?php

namespace App\Modules\Order\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // Cart items
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'items.*.price' => ['required', 'numeric', 'min:0'],

            // Billing information
            'billing.name' => ['required', 'string', 'max:255'],
            'billing.email' => ['required', 'string', 'email', 'max:255'],
            'billing.address' => ['required', 'string', 'max:500'],
            'billing.city' => ['required', 'string', 'max:255'],
            'billing.state' => ['required', 'string', 'max:255'],
            'billing.postal_code' => ['required', 'string', 'max:20'],
            'billing.country' => ['required', 'string', 'max:255'],

            // Payment information (optional for now, will be required with Stripe)
            'payment_method' => ['nullable', 'string', 'in:stripe,paypal,offline'],

            // Terms acceptance
            'terms_accepted' => ['required', 'accepted'],

            // Additional metadata
            'metadata' => ['nullable', 'array'],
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
            'items.required' => 'Your cart is empty. Please add items before checkout.',
            'items.min' => 'Your cart must contain at least one item.',
            'items.*.product_id.exists' => 'One or more products in your cart no longer exist.',
            'items.*.quantity.min' => 'Product quantity must be at least 1.',
            'items.*.quantity.max' => 'Product quantity cannot exceed 100.',
            'billing.name.required' => 'Billing name is required.',
            'billing.email.required' => 'Billing email is required.',
            'billing.email.email' => 'Please provide a valid email address.',
            'billing.address.required' => 'Billing address is required.',
            'billing.city.required' => 'City is required.',
            'billing.state.required' => 'State/Province is required.',
            'billing.postal_code.required' => 'Postal code is required.',
            'billing.country.required' => 'Country is required.',
            'terms_accepted.accepted' => 'You must accept the terms and conditions to proceed.',
        ];
    }

    /**
     * Get custom attribute names for validator errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'billing.name' => 'billing name',
            'billing.email' => 'billing email',
            'billing.address' => 'billing address',
            'billing.city' => 'city',
            'billing.state' => 'state/province',
            'billing.postal_code' => 'postal code',
            'billing.country' => 'country',
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        // Ensure billing data is properly structured
        if ($this->has('name') && !$this->has('billing.name')) {
            $this->merge([
                'billing' => [
                    'name' => $this->input('name'),
                    'email' => $this->input('email'),
                    'address' => $this->input('address'),
                    'city' => $this->input('city'),
                    'state' => $this->input('state'),
                    'postal_code' => $this->input('postal_code'),
                    'country' => $this->input('country'),
                ],
            ]);
        }
    }
}
