<?php

namespace App\Modules\Product\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        /** @var \Illuminate\Contracts\Auth\Guard $auth */
        $auth = auth();
        /** @psalm-suppress UndefinedInterfaceMethod */
        return $auth->check();
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'short_description' => ['sometimes', 'required', 'string', 'max:500'],
            'long_description' => ['sometimes', 'required', 'string', 'max:10000'],
            'rich_description' => ['nullable', 'string'],
            'category_id' => ['sometimes', 'required', 'exists:categories,id'],
            'price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'currency' => ['sometimes', 'required', 'string', 'in:USD,EUR,GBP,JPY,AUD,CAD,CHF,HKD,SGD,SEK'],
            'version' => ['sometimes', 'required', 'string', 'max:50'],
            'tech_stack' => ['nullable', 'array'],
            'tech_stack.*' => ['string', 'max:50'],
            'demo_url' => ['nullable', 'url', 'max:500'],
            'main_image' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:2048'],
            'gallery_images' => ['nullable', 'array', 'max:5'],
            'gallery_images.*' => ['image', 'mimes:jpeg,jpg,png,webp', 'max:2048'],
            'product_file' => ['nullable', 'file', 'mimes:zip', 'max:51200'], // 50MB max
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Product title is required',
            'short_description.required' => 'Short description is required',
            'long_description.required' => 'Long description is required',
            'category_id.required' => 'Please select a category',
            'category_id.exists' => 'Selected category does not exist',
            'price.required' => 'Price is required',
            'price.numeric' => 'Price must be a valid number',
            'price.min' => 'Price cannot be negative',
            'currency.required' => 'Currency is required',
            'currency.in' => 'Invalid currency selected',
            'version.required' => 'Version is required',
            'demo_url.url' => 'Demo URL must be a valid URL',
            'main_image.image' => 'Main image must be an image file',
            'main_image.mimes' => 'Main image must be jpeg, jpg, png, or webp',
            'main_image.max' => 'Main image must not exceed 2MB',
            'gallery_images.max' => 'You can upload a maximum of 5 gallery images',
            'gallery_images.*.image' => 'All gallery files must be images',
            'gallery_images.*.mimes' => 'Gallery images must be jpeg, jpg, png, or webp',
            'gallery_images.*.max' => 'Each gallery image must not exceed 2MB',
            'product_file.file' => 'Product file must be a valid file',
            'product_file.mimes' => 'Product file must be a ZIP archive',
            'product_file.max' => 'Product file must not exceed 50MB',
        ];
    }
}
