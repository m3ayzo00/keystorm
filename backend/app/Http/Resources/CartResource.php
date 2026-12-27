<?php

namespace App\Http\Resources;

use App\Models\Cart;
use App\Models\CartItem;
use App\Services\CartService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Needs CartService::load(). All totals are calculated here from live prices.
 *
 * @mixin Cart
 */
class CartResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $lines = $this->items->map(fn (CartItem $item) => $this->line($item));

        return [
            'items' => $lines,
            'items_count' => $this->items->sum('quantity'),
            'total_cents' => $lines->sum('line_total_cents'),
            'can_checkout' => $lines->isNotEmpty() && $lines->every(fn (array $line) => $line['problem'] === null),
        ];
    }

    /** @return array<string, mixed> */
    private function line(CartItem $item): array
    {
        $offer = $item->offer;
        $product = $offer->product;
        $stock = $offer->isForSale() ? (int) $offer->stock : 0;

        return [
            'id' => $item->id,
            'quantity' => $item->quantity,
            'max_quantity' => min($stock, CartService::MAX_PER_OFFER),
            'unit_price_cents' => $offer->price_cents,
            'line_total_cents' => $offer->price_cents * $item->quantity,
            'problem' => match (true) {
                $stock === 0 => 'Sold out. Remove it to continue.',
                $item->quantity > $stock => "Only {$stock} left. Lower the quantity to continue.",
                default => null,
            },
            'seller' => new SellerResource($offer->seller),
            'product' => [
                'slug' => $product->slug,
                'title' => $product->title,
                'cover_url' => $product->cover_path,
                'platform' => $product->platform->name,
                'region' => $product->region->name,
            ],
        ];
    }
}
