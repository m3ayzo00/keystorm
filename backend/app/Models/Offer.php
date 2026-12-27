<?php

namespace App\Models;

use Database\Factories\OfferFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * One seller's price for one product.
 *
 * @property int|null $stock only after withStock()
 */
#[Fillable(['product_id', 'seller_id', 'price_cents', 'is_active'])]
class Offer extends Model
{
    /** @use HasFactory<OfferFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'stock' => 'integer'];
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /** @return BelongsTo<Seller, $this> */
    public function seller(): BelongsTo
    {
        return $this->belongsTo(Seller::class);
    }

    /** @return HasMany<DigitalKey, $this> */
    public function digitalKeys(): HasMany
    {
        return $this->hasMany(DigitalKey::class);
    }

    /** @param Builder<Offer> $query */
    public function scopeWithStock(Builder $query): void
    {
        $query->withCount(['digitalKeys as stock' => fn (Builder $keys) => $keys->whereNull('order_item_id')]);
    }

    public function isForSale(): bool
    {
        return $this->is_active && $this->product->is_active;
    }
}
