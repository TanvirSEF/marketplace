<?php

namespace App\Modules\Order\Http\Resources;

use App\Modules\Order\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderItemResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var OrderItem $this */
        return [
            'id' => $this->id,
            'product' => [
                'id' => $this->product_id,
                'title' => $this->product_title,
                'slug' => $this->product_slug,
                'description' => $this->product_description,
                'image_url' => $this->product_image_url,
                'version' => $this->product_version,
            ],
            'price' => (float) $this->price,
            'quantity' => $this->quantity,
            'subtotal' => (float) $this->subtotal,
            'currency' => $this->currency,
            'seller' => [
                'id' => $this->seller_id,
                'name' => $this->seller_name,
            ],
            'license_key' => $this->license_key,
            'is_downloadable' => $this->is_downloadable,
            'download_count' => $this->download_count,
            'download_limit' => $this->download_limit,
            'download_expires_at' => $this->download_expires_at?->toIso8601String(),
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
