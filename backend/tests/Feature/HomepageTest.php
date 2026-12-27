<?php

namespace Tests\Feature;

use App\Enums\HomepageBlock;
use App\Models\HomepageBanner;
use App\Models\HomepageSection;
use App\Models\Offer;
use App\Models\Product;
use Database\Seeders\HomepageSeeder;
use Tests\TestCase;

class HomepageTest extends TestCase
{
    /** @param array<string, mixed> $attributes */
    private function product(string $title, array $attributes, int $stock = 1, int $price = 1000): void
    {
        Offer::factory()->for(Product::factory()->state(['title' => $title, ...$attributes]))->stocked($stock)->create(['price_cents' => $price]);
    }

    public function test_the_database_decides_which_blocks_are_shown(): void
    {
        $this->seed(HomepageSeeder::class);
        HomepageSection::query()->where('block', HomepageBlock::Trending)->update(['is_active' => false]);
        HomepageSection::query()->where('block', HomepageBlock::Deals)->update(['position' => 99, 'title' => 'Crazy prices']);

        $sections = $this->getJson('/api/homepage')->assertOk()->json('data');

        $this->assertSame(['banners', 'best-sellers', 'platforms', 'new-arrivals', 'deals'], array_column($sections, 'block'));
        $this->assertSame('Crazy prices', end($sections)['title']);
    }

    public function test_banners_come_from_the_database(): void
    {
        $this->seed(HomepageSeeder::class);
        HomepageBanner::query()->where('position', 0)->update(['is_active' => false]);

        $this->getJson('/api/banners')->assertOk()->assertJsonCount(3, 'data')->assertJsonPath('data.0.title', 'Forza Horizon 5');
    }

    public function test_each_product_block_makes_its_own_choice(): void
    {
        $this->product('Classic', ['units_sold' => 900, 'popularity' => 50, 'released_on' => now()->subYears(9), 'original_price_cents' => 1100, 'created_at' => now()->subDays(9)]);
        $this->product('Bargain', ['units_sold' => 10, 'popularity' => 10, 'released_on' => now()->subYears(5), 'original_price_cents' => 9000, 'created_at' => now()->subDays(5)]);
        $this->product('Hype', ['units_sold' => 100, 'popularity' => 999, 'released_on' => now()->subMonths(2), 'original_price_cents' => 1000, 'created_at' => now()->subDay()]);
        $this->product('Sold out', ['units_sold' => 9999, 'popularity' => 9999, 'released_on' => now()], 0);

        $first = fn (string $block) => $this->getJson("/api/{$block}")->assertOk()->json('data.*.title');

        $this->assertSame(['Classic', 'Hype', 'Bargain'], $first('best-sellers'));
        $this->assertSame(['Bargain', 'Classic'], $first('deals'));
        $this->assertSame(['Hype'], $first('trending'));
        $this->assertSame(['Hype', 'Bargain', 'Classic'], $first('new-arrivals'));
    }

    public function test_the_block_size_comes_from_the_database(): void
    {
        $this->seed();
        HomepageSection::query()->where('block', HomepageBlock::BestSellers)->update(['item_limit' => 3]);

        $this->getJson('/api/best-sellers')->assertJsonCount(3, 'data');
        $this->getJson('/api/platforms')->assertJsonCount(7, 'data')->assertJsonPath('data.0.products_count', 13);
    }

    public function test_an_empty_shop_gives_empty_blocks(): void
    {
        foreach (['homepage', 'banners', 'best-sellers', 'deals', 'trending', 'new-arrivals', 'platforms'] as $block) {
            $this->getJson("/api/{$block}")->assertOk()->assertJsonCount(0, 'data');
        }
    }
}
