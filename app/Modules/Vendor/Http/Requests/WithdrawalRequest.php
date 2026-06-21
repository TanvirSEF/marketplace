<?php

namespace App\Modules\Vendor\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class WithdrawalRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Only verified sellers can request withdrawals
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
        $minimumWithdrawal = config('marketplace.payout.minimum_withdrawal', 10.00);

        return [
            'amount' => [
                'required',
                'numeric',
                "min:{$minimumWithdrawal}",
                function ($attribute, $value, $fail) {
                    $availableEarnings = app(\App\Modules\Vendor\Services\SellerPaymentService::class)
                        ->getAvailableEarnings($this->user()->id);

                    if (($value * 100) > $availableEarnings) {
                        $fail('The amount exceeds your available earnings.');
                    }
                },
            ],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        $minimumWithdrawal = config('marketplace.payout.minimum_withdrawal', 10.00);

        return [
            'amount.required' => 'Please enter a withdrawal amount.',
            'amount.numeric' => 'The amount must be a valid number.',
            'amount.min' => "The minimum withdrawal amount is \${$minimumWithdrawal}.",
            'notes.max' => 'Notes cannot exceed 500 characters.',
        ];
    }
}
