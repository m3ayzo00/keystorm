<?php

namespace Tests\Feature;

use App\Models\Offer;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Region;
use App\Models\Seller;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CatalogueTest extends TestCase
{
    /** @param array<string, mixed> $attributes */
    private function product(string $title, int $price = 1000, int $stock = 1, array $attributes = []): Product
    {
        $product = Product::factory()->create(['title' => $title, ...$attributes]);
        Offer::factory()->for($product)->stocked($stock)->create(['price_cents' => $price]);

        return $product;
    }

    /** @return list<string> */
    private function titles(string $query): array
    {
        return $this->getJson("/api/products?{$query}")->assertOk()->json('data.*.title');
    }

    public function test_a_card_shows_the_cheapest_price_that_is_in_stock(): void
    {
        $product = $this->product('Game', 2000, 2, ['original_price_cents' => 4000]);
        Offer::factory()->for($product)->create(['price_cents' => 500]); // cheaper, but no keys
        Offer::factory()->for($product)->stocked(3)->create(['price_cents' => 100, 'is_active' => false]);

        $this->getJson('/api/products')
            ->assertJsonPath('data.0.price_cents', 2000)
            ->assertJsonPath('data.0.discount_percent', 50)
            ->assertJsonPath('data.0.stock', 2);
    }

    public function test_a_sold_out_product_has_no_price_and_is_sorted_last(): void
    {
        $this->product('Sold out', 100, 0);
        $this->product('Cheap', 500);
        $this->product('Expensive', 5000);

        $this->assertSame(['Cheap', 'Expensive', 'Sold out'], $this->titles('sort=price_asc'));
        $this->assertSame(['Expensive', 'Cheap', 'Sold out'], $this->titles('sort=price_desc'));
        $this->assertSame(['Cheap', 'Expensive'], $this->titles('sort=price_asc&in_stock=1'));
    }

    public function test_products_can_be_sorted_by_popularity_release_date_and_discount(): void
    {
        $this->product('Old hit', 5000, 1, ['popularity' => 900, 'released_on' => '2015-01-01', 'original_price_cents' => 6000]);
        $this->product('New flop', 1000, 1, ['popularity' => 10, 'released_on' => '2026-01-01', 'original_price_cents' => 6000]);

        $this->assertSame(['Old hit', 'New flop'], $this->titles('sort=popularity'));
        $this->assertSame(['New flop', 'Old hit'], $this->titles('sort=newest'));
        $this->assertSame(['New flop', 'Old hit'], $this->titles('sort=discount'));
    }

    public function test_filters_can_be_combined(): void
    {
        $steam = Platform::factory()->create(['slug' => 'steam']);
        $xbox = Platform::factory()->create(['slug' => 'xbox']);
        $europe = Region::factory()->create(['slug' => 'europe']);
        $this->product('A', 1000, 1, ['platform_id' => $steam->id, 'region_id' => $europe->id]);
        $this->product('B', 3000, 1, ['platform_id' => $steam->id]);
        $this->product('C', 2000, 1, ['platform_id' => $xbox->id, 'region_id' => $europe->id, 'type' => 'gift_card']);
        $this->product('D');

        $this->assertEqualsCanonicalizing(['A', 'B', 'C'], $this->titles('platforms=steam,xbox'));
        $this->assertEqualsCanonicalizing(['A', 'C'], $this->titles('regions=europe'));
        $this->assertSame(['A'], $this->titles('platforms=steam&regions=europe'));
        $this->assertSame(['C'], $this->titles('types=gift_card'));
        $this->assertEqualsCanonicalizing(['B', 'C'], $this->titles('min_price=20&max_price=30'));
        $this->assertSame([], $this->titles('platforms=unknown'));
    }

    #[DataProvider('invalidFilters')]
    public function test_impossible_filters_are_refused(string $query, string $field): void
    {
        $this->getJson("/api/products?{$query}")->assertUnprocessable()->assertJsonValidationErrors($field);
    }

    /** @return array<string, array{string, string}> */
    public static function invalidFilters(): array
    {
        return [
            'maximum below minimum' => ['min_price=30&max_price=20', 'max_price'],
            'negative price' => ['min_price=-1', 'min_price'],
            'price is text' => ['min_price=abc&max_price=5', 'min_price'],
            'unknown sorting' => ['sort=price;drop table', 'sort'],
            'unknown type' => ['types=car', 'types.0'],
            'page zero' => ['page=0', 'page'],
            'too many per page' => ['per_page=1000', 'per_page'],
        ];
    }

    public function test_every_product_appears_on_exactly_one_page(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->product("Game {$i}", 1000, 1, ['popularity' => 1]); // equal popularity: the hard case
        }

        $this->getJson('/api/products?per_page=2&page=1')
            ->assertJsonPath('meta.total', 5)->assertJsonPath('meta.last_page', 3)->assertJsonCount(2, 'data');

        $all = [...$this->titles('per_page=2&page=1'), ...$this->titles('per_page=2&page=2'), ...$this->titles('per_page=2&page=3')];
        $this->assertCount(5, array_unique($all));
        $this->assertSame([], $this->titles('per_page=2&page=4'));
    }

    public function test_hidden_products_are_not_visible_anywhere(): void
    {
        $hidden = $this->product('Hidden gem', 1000, 1, ['is_active' => false]);

        $this->assertSame([], $this->titles(''));
        $this->getJson("/api/products/{$hidden->slug}")->assertNotFound();
        $this->getJson("/api/products/{$hidden->slug}/offers")->assertNotFound();
        $this->getJson('/api/search?q=hidden')->assertJsonCount(0, 'data');
    }

    public function test_a_product_can_be_opened_by_id_or_slug(): void
    {
        $product = $this->product('Half Moon', 1500, 2, ['languages' => ['English', 'Polish']]);

        foreach ([$product->id, $product->slug] as $key) {
            $this->getJson("/api/products/{$key}")
                ->assertOk()
                ->assertJsonPath('data.title', 'Half Moon')
                ->assertJsonPath('data.languages', ['English', 'Polish'])
                ->assertJsonPath('data.offers_count', 1)
                ->assertJsonStructure(['data' => ['description', 'publisher', 'released_on', 'type' => ['label'], 'region' => ['activation_note']]]);
        }

        $this->getJson('/api/products/does-not-exist')->assertNotFound()->assertExactJson(['message' => 'Not found.']);
        $this->getJson('/api/products/99999999999999999999999')->assertNotFound();
    }

    public function test_offers_are_sorted_by_stock_then_price_then_rating(): void
    {
        $product = Product::factory()->create();
        $offer = fn (string $seller, float $rating, int $price, int $stock) => Offer::factory()->for($product)
            ->for(Seller::factory()->state(['name' => $seller, 'rating' => $rating]))
            ->stocked($stock)->create(['price_cents' => $price]);
        $offer('Empty', 9.9, 100, 0);
        $offer('Pricey', 9.9, 900, 1);
        $offer('Cheap, low rating', 7.0, 500, 1);
        $offer('Cheap, high rating', 9.0, 500, 4);

        $response = $this->getJson("/api/products/{$product->slug}/offers")->assertOk();

        $this->assertSame(['Cheap, high rating', 'Cheap, low rating', 'Pricey', 'Empty'], $response->json('data.*.seller.name'));
        $this->assertSame([4, 1, 1, 0], $response->json('data.*.stock'));
    }

    public function test_public_pages_never_contain_keys_and_set_no_cookies(): void
    {
        $this->seed();
        $slug = Product::query()->first()->slug;

        foreach (['/api/products', "/api/products/{$slug}", "/api/products/{$slug}/offers", '/api/search?q=game', '/api/best-sellers', '/api/deals'] as $url) {
            $response = $this->getJson($url)->assertOk();
            $this->assertStringNotContainsString('DEMO-', $response->getContent());
            $this->assertStringNotContainsString('code', $response->getContent());
            $this->assertSame([], $response->headers->getCookies());
        }
    }
}
