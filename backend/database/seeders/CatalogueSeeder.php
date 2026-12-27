<?php

namespace Database\Seeders;

use App\Enums\ProductType;
use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Region;
use App\Models\Seller;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Fills the shop with products, sellers, offers and fictional keys.
 * The random numbers start from a fixed value, so everyone gets the same shop.
 */
class CatalogueSeeder extends Seeder
{
    /** These products have offers but no keys, to show what "out of stock" looks like. */
    private const SOLD_OUT = ['red-dead-online', 'the-sims-4-seasons'];

    public function run(): void
    {
        mt_srand(2027);

        DB::transaction(function () {
            $platforms = $this->platforms();
            $regions = $this->regions();
            $sellers = $this->sellers();

            foreach (require database_path('data/products.php') as $index => $row) {
                $product = $this->product($row, $index, $platforms, $regions);
                $this->offers($product, $sellers);
            }
        });
    }

    /** @return Collection<string, Platform> */
    private function platforms(): Collection
    {
        $names = ['Steam', 'PlayStation', 'Xbox', 'Nintendo', 'Epic Games', 'EA App', 'Ubisoft Connect'];

        return collect($names)->mapWithKeys(fn (string $name, int $position) => [
            Str::slug($name) => Platform::query()->create(['name' => $name, 'slug' => Str::slug($name), 'position' => $position]),
        ]);
    }

    /** @return Collection<string, Region> */
    private function regions(): Collection
    {
        $notes = [
            'Global' => 'This key can be activated in every country.',
            'Europe' => 'This key can only be activated with an account from a European country.',
            'North America' => 'This key can only be activated with an account from the United States, Canada or Mexico.',
        ];

        return collect(array_keys($notes))->mapWithKeys(fn (string $name, int $position) => [
            Str::slug($name) => Region::query()->create([
                'name' => $name, 'slug' => Str::slug($name), 'activation_note' => $notes[$name], 'position' => $position,
            ]),
        ]);
    }

    /** @return Collection<int, Seller> */
    private function sellers(): Collection
    {
        $sellers = [
            ['PixelPort', 9.9, 184200], ['KeyNorth', 9.8, 96300], ['Level Nine', 9.7, 71250], ['Bitwise Games', 9.5, 40800],
            ['Loot Lagoon', 9.3, 25600], ['Coin and Quest', 9.1, 11900], ['Turbo Codes', 8.6, 5300], ['Second Save', 7.9, 870],
        ];

        return collect($sellers)->map(fn (array $row) => Seller::query()->create([
            'name' => $row[0], 'slug' => Str::slug($row[0]), 'rating' => $row[1], 'sales_count' => $row[2],
        ]));
    }

    /**
     * @param  array{string, string, string, string, float, string, string, int, string}  $row
     * @param  Collection<string, Platform>  $platforms
     * @param  Collection<string, Region>  $regions
     */
    private function product(array $row, int $index, Collection $platforms, Collection $regions): Product
    {
        [$title, $platform, $region, $type, $price, $releasedOn, $publisher, $popularity, $description] = $row;
        $slug = Str::slug(str_replace(['&', "'"], [' and ', ''], $title));

        return Product::query()->create([
            'platform_id' => $platforms[$platform]->id,
            'region_id' => $regions[$region]->id,
            'title' => $title,
            'slug' => $slug,
            'type' => ProductType::from($type),
            'description' => $description,
            'languages' => $this->languages($region),
            'publisher' => $publisher,
            'cover_path' => "/media/covers/{$slug}.webp",
            'original_price_cents' => (int) round($price * 100),
            'popularity' => $popularity,
            'units_sold' => $popularity * mt_rand(6, 14),
            'released_on' => $releasedOn,
            // Spread over the past weeks, in mixed order, so "Recently added" is not just the end of the list.
            'created_at' => now()->subHours((($index * 17) % 46) * 19 + 5),
        ]);
    }

    /** @return list<string> */
    private function languages(string $region): array
    {
        return match ($region) {
            'europe' => ['English', 'German', 'French', 'Spanish', 'Italian', 'Polish'],
            'north-america' => ['English', 'Spanish', 'French'],
            default => ['English', 'German', 'French', 'Spanish', 'Portuguese', 'Japanese'],
        };
    }

    /** @param Collection<int, Seller> $sellers */
    private function offers(Product $product, Collection $sellers): void
    {
        // Prepaid credit hardly ever gets cheap, games do.
        [$lowest, $highest] = $product->type === ProductType::GiftCard ? [88, 104] : [34, 92];
        $basePercent = mt_rand($lowest, $highest);

        $ranks = $sellers->keys()->sortBy(fn () => mt_rand())->take(mt_rand(3, 6));

        foreach ($ranks as $rank) {
            $percent = min(108, max($lowest, $basePercent + mt_rand(0, 14)));
            $offer = Offer::query()->create([
                'product_id' => $product->id,
                'seller_id' => $sellers[$rank]->id,
                'price_cents' => max(99, (int) round($product->original_price_cents * $percent / 100) - mt_rand(0, 9)),
            ]);

            $soldOut = in_array($product->slug, self::SOLD_OUT, true) || mt_rand(1, 9) === 1;
            $this->keys($offer, $soldOut ? 0 : mt_rand(2, 18));
        }
    }

    private function keys(Offer $offer, int $amount): void
    {
        $rows = [];
        for ($i = 0; $i < $amount; $i++) {
            $code = DigitalKey::randomCode();
            $rows[] = [
                'offer_id' => $offer->id,
                'code' => encrypt($code, false),
                'code_hash' => DigitalKey::hash($code),
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        DigitalKey::query()->insert($rows);
    }
}
