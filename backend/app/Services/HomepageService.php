<?php

namespace App\Services;

use App\Enums\HomepageBlock;
use App\Models\HomepageBanner;
use App\Models\HomepageSection;
use App\Models\Platform;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

/**
 * Fills the homepage blocks. Which blocks are shown, their order, titles and size come from
 * the homepage_sections table. Each block is loaded by its own endpoint.
 */
class HomepageService
{
    private const DEFAULT_LIMIT = 10;

    /** @return Collection<int, HomepageSection> */
    public function sections(): Collection
    {
        return HomepageSection::query()->where('is_active', true)->orderBy('position')->get();
    }

    /** @return Collection<int, HomepageBanner> */
    public function banners(): Collection
    {
        return HomepageBanner::query()
            ->where('is_active', true)
            ->orderBy('position')
            ->limit($this->limitFor(HomepageBlock::Banners))
            ->get();
    }

    /** @return Collection<int, Product> */
    public function bestSellers(): Collection
    {
        return $this->productBlock(HomepageBlock::BestSellers, fn (Builder $query) => $query->orderByDesc('products.units_sold'));
    }

    /** @return Collection<int, Product> */
    public function deals(): Collection
    {
        return $this->productBlock(HomepageBlock::Deals, fn (Builder $query) => $query
            ->whereColumn('market.starting_price_cents', '<', 'products.original_price_cents')
            ->orderByRaw(CatalogueService::biggestDiscountFirst()));
    }

    /**
     * Popular products that came out in the last two years.
     *
     * @return Collection<int, Product>
     */
    public function trending(): Collection
    {
        return $this->productBlock(HomepageBlock::Trending, fn (Builder $query) => $query
            ->where('products.released_on', '>=', now()->subYears(2)->toDateString())
            ->orderByDesc('products.popularity'));
    }

    /**
     * Products most recently added to the shop (not the same as the release date).
     *
     * @return Collection<int, Product>
     */
    public function newArrivals(): Collection
    {
        return $this->productBlock(HomepageBlock::NewArrivals, fn (Builder $query) => $query->orderByDesc('products.created_at'));
    }

    /** @return Collection<int, Platform> */
    public function platforms(): Collection
    {
        return Platform::query()
            ->withCount(['products' => fn (Builder $products) => $products->where('is_active', true)])
            ->orderBy('position')
            ->get();
    }

    /**
     * @param  callable(Builder<Product>): mixed  $choose
     * @return Collection<int, Product>
     */
    private function productBlock(HomepageBlock $block, callable $choose): Collection
    {
        $query = Product::query()->withMarket()->where('market.stock', '>', 0);
        $choose($query);

        return $query->orderBy('products.id')->limit($this->limitFor($block))->get();
    }

    private function limitFor(HomepageBlock $block): int
    {
        return HomepageSection::query()->where('block', $block)->value('item_limit') ?? self::DEFAULT_LIMIT;
    }
}
