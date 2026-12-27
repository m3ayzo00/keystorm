<?php

namespace App\Services;

use App\Models\Offer;
use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

/** The product list and product pages. All filtering, sorting and paging happens in the database. */
class CatalogueService
{
    public const SORTS = ['relevance', 'popularity', 'price_asc', 'price_desc', 'newest', 'discount'];

    public const DEFAULT_PER_PAGE = 20;

    public function __construct(private readonly SearchService $search) {}

    /**
     * @param array{
     *     q?: string|null, platforms?: list<string>, regions?: list<string>, types?: list<string>,
     *     min_price?: float|null, max_price?: float|null, in_stock?: bool, sort?: string|null, per_page?: int|null
     * } $filters
     * @return array{products: LengthAwarePaginator<int, Product>, corrected: bool}
     */
    public function browse(array $filters): array
    {
        $query = Product::query()->withMarket();
        $term = $filters['q'] ?? null;
        $corrected = $term ? $this->search->apply($query, $term) : false;

        if (! empty($filters['platforms'])) {
            $query->whereHas('platform', fn (Builder $platform) => $platform->whereIn('slug', $filters['platforms']));
        }
        if (! empty($filters['regions'])) {
            $query->whereHas('region', fn (Builder $region) => $region->whereIn('slug', $filters['regions']));
        }
        if (! empty($filters['types'])) {
            $query->whereIn('products.type', $filters['types']);
        }
        if (isset($filters['min_price'])) {
            $query->where('market.starting_price_cents', '>=', $this->toCents($filters['min_price']));
        }
        if (isset($filters['max_price'])) {
            $query->where('market.starting_price_cents', '<=', $this->toCents($filters['max_price']));
        }
        if (! empty($filters['in_stock'])) {
            $query->where('market.stock', '>', 0);
        }

        $this->sort($query, $filters['sort'] ?? ($term ? 'relevance' : 'popularity'), $term);

        return [
            'products' => $query->paginate($filters['per_page'] ?? self::DEFAULT_PER_PAGE)->withQueryString(),
            'corrected' => $corrected,
        ];
    }

    /**
     * The short list under the search bar.
     *
     * @return array{products: Collection<int, Product>, corrected: bool}
     */
    public function suggest(string $term, int $limit): array
    {
        $query = Product::query()->withMarket();
        $corrected = $this->search->apply($query, $term);
        $this->sort($query, 'relevance', $term);

        return ['products' => $query->limit($limit)->get(), 'corrected' => $corrected];
    }

    /** Accepts the numeric id or the readable slug. */
    public function find(string $idOrSlug): Product
    {
        $isId = ctype_digit($idOrSlug) && strlen($idOrSlug) < 19;

        return Product::query()->withMarket()
            ->where($isId ? 'products.id' : 'products.slug', $idOrSlug)
            ->firstOrFail();
    }

    /**
     * In-stock offers first, cheapest first, better rated seller first when prices are equal.
     *
     * @return Collection<int, Offer>
     */
    public function offersFor(Product $product): Collection
    {
        return Offer::query()
            ->withStock()
            ->with('seller')
            ->where('product_id', $product->id)
            ->where('is_active', true)
            ->get()
            ->sortBy(fn (Offer $offer) => [$offer->stock > 0 ? 0 : 1, $offer->price_cents, -$offer->seller->rating])
            ->values();
    }

    /** @param Builder<Product> $query */
    private function sort(Builder $query, string $sort, ?string $term): void
    {
        match ($sort) {
            'price_asc' => $query->orderByRaw('market.starting_price_cents asc nulls last'),
            'price_desc' => $query->orderByRaw('market.starting_price_cents desc nulls last'),
            'newest' => $query->orderByDesc('products.released_on'),
            'discount' => $query->orderByRaw(self::biggestDiscountFirst()),
            'relevance' => $term
                ? $this->search->orderByRelevance($query, $term)
                : $query->orderByDesc('products.popularity'),
            default => $query->orderByDesc('products.popularity'),
        };

        // A fixed tie-breaker, so a product never shows up on two pages.
        $query->orderBy('products.id');
    }

    public static function biggestDiscountFirst(): string
    {
        return 'market.starting_price_cents::numeric / nullif(products.original_price_cents, 0) asc nulls last';
    }

    private function toCents(float $euros): int
    {
        return (int) round($euros * 100);
    }
}
