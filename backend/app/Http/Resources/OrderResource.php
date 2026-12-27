<?php

namespace App\Http\Resources;

use App\Models\DigitalKey;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * An order for its owner. Keys are included only when the controller loaded them,
 * which happens on the detail page and right after checkout, never in the list.
 *
 * @mixin Order
 */
class OrderResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'number' => $this->number,
            'status' => $this->status->value,
            'total_cents' => $this->total_cents,
            'created_at' => $this->created_at,
            'items' => $this->items->map(fn (OrderItem $item) => [
                'id' => $item->id,
                'title' => $item->product_title,
                'platform' => $item->platform_name,
                'region' => $item->region_name,
                'seller' => $item->seller_name,
                'unit_price_cents' => $item->unit_price_cents,
                'quantity' => $item->quantity,
                // Empty if the product was removed from the catalogue later.
                'slug' => $item->product?->slug,
                'cover_url' => $item->product?->cover_path,
                ...($item->relationLoaded('digitalKeys')
                    ? ['keys' => $item->digitalKeys->map(fn (DigitalKey $key) => $key->code)]
                    : []),
            ]),
            'payment' => $this->payment ? [
                'provider' => $this->payment->provider,
                'status' => $this->payment->status->value,
                'reference' => $this->payment->reference,
            ] : null,
        ];
    }
}
