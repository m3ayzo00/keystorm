<?php

namespace App\Http\Resources;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The short version of a product, used on cards. Needs Product::withMarket().
 *
 * @mixin Product
 */
class ProductResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $discount = $this->discountPercent();

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'type' => ['value' => $this->type->value, 'label' => $this->type->label()],
            'cover_url' => $this->cover_path,
            'platform' => new PlatformResource($this->platform),
            'region' => new RegionResource($this->region),
            'price_cents' => $this->starting_price_cents,
            // Only sent when it is a real saving, so the page never shows a fake discount.
            'original_price_cents' => $discount ? $this->original_price_cents : null,
            'discount_percent' => $discount,
            'stock' => $this->stock ?? 0,
        ];
    }
}
