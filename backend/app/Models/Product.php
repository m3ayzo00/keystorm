<?php

namespace App\Models;

use App\Enums\ProductType;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property ProductType $type
 * @property list<string> $languages
 * @property Carbon $released_on
 * @property int|null $starting_price_cents only after withMarket()
 * @property int|null $stock only after withMarket()
 * @property int|null $offers_count only after withMarket()
 */
#[Fillable([
    'platform_id', 'region_id', 'title', 'slug', 'type', 'description', 'languages', 'publisher',
    'cover_path', 'original_price_cents', 'popularity', 'units_sold', 'released_on', 'is_active', 'created_at',
])]
class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'type' => ProductType::class,
            'languages' => 'array',
            'released_on' => 'date',
            'is_active' => 'boolean',
            'starting_price_cents' => 'integer',
            'stock' => 'integer',
            'offers_count' => 'integer',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (Product $product) {
            $product->search_title = self::searchable($product->title);
        });
    }

    /** "Marvel's Spider-Man 2" becomes "marvels spider man 2". Search terms go through the same step. */
    public static function searchable(string $text): string
    {
        return Str::of($text)->ascii()->lower()
            ->replace("'", '')
            ->replaceMatches('/[^a-z0-9]+/', ' ')
            ->trim()
            ->toString();
    }

    /** @return BelongsTo<Platform, $this> */
    public function platform(): BelongsTo
    {
        return $this->belongsTo(Platform::class);
    }

    /** @return BelongsTo<Region, $this> */
    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class);
    }

    /** @return HasMany<Offer, $this> */
    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class);
    }

    /**
     * Adds live market data to each product: the cheapest price that is in stock,
     * the total stock and the number of offers.
     *
     * @param  Builder<Product>  $query
     */
    public function scopeWithMarket(Builder $query): void
    {
        $market = Offer::query()
            ->leftJoinSub(DigitalKey::stockPerOffer(), 'stock_per_offer', 'stock_per_offer.offer_id', '=', 'offers.id')
            ->where('offers.is_active', true)
            ->groupBy('offers.product_id')
            ->select('offers.product_id')
            ->selectRaw('count(*) as offers_count')
            ->selectRaw('coalesce(sum(stock_per_offer.stock), 0) as stock')
            ->selectRaw('min(offers.price_cents) filter (where stock_per_offer.stock > 0) as starting_price_cents');

        $query->leftJoinSub($market, 'market', 'market.product_id', '=', 'products.id')
            ->select('products.*', 'market.offers_count', 'market.stock', 'market.starting_price_cents')
            ->where('products.is_active', true)
            ->with(['platform', 'region']);
    }

    public function discountPercent(): ?int
    {
        $price = $this->starting_price_cents;

        if (! $price || ! $this->original_price_cents || $price >= $this->original_price_cents) {
            return null;
        }

        return (int) floor((1 - $price / $this->original_price_cents) * 100) ?: null;
    }
}
