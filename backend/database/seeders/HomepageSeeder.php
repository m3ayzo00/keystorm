<?php

namespace Database\Seeders;

use App\Enums\HomepageBlock;
use App\Models\HomepageBanner;
use App\Models\HomepageSection;
use Illuminate\Database\Seeder;

class HomepageSeeder extends Seeder
{
    public function run(): void
    {
        $sections = [
            [HomepageBlock::Banners, 'Highlights', null, 4],
            [HomepageBlock::BestSellers, 'Best-selling games', 'What players buy most', 10],
            [HomepageBlock::Deals, 'Featured deals', 'The biggest savings right now', 10],
            [HomepageBlock::Trending, 'Trending now', 'Recent releases everyone talks about', 10],
            [HomepageBlock::Platforms, 'Popular platforms', 'Find keys for the system you play on', 7],
            [HomepageBlock::NewArrivals, 'Recently added', 'Fresh in the shop', 10],
        ];

        foreach ($sections as $position => [$block, $title, $subtitle, $limit]) {
            HomepageSection::query()->create([
                'block' => $block, 'title' => $title, 'subtitle' => $subtitle, 'item_limit' => $limit, 'position' => $position,
            ]);
        }

        $banners = [
            ['Winter deals', 'Big worlds, small prices', 'Compare sellers and get your key in seconds.', 'See all deals', '/store?sort=discount', 'winter-deals'],
            ['Start your engines', 'Forza Horizon 5', 'Race across deserts, jungles and cities.', 'Compare offers', '/product/forza-horizon-5', 'racing-season'],
            ['Last-minute present', 'Gift cards that always fit', 'Steam, PlayStation, Xbox and Nintendo credit.', 'Pick a gift card', '/store?types=gift_card', 'gift-cards'],
            ['Just released', 'Discover new worlds', 'The newest games from trusted sellers.', 'Show new games', '/store?types=game&sort=newest', 'new-worlds'],
        ];

        foreach ($banners as $position => [$eyebrow, $title, $subtitle, $label, $url, $image]) {
            HomepageBanner::query()->create([
                'eyebrow' => $eyebrow, 'title' => $title, 'subtitle' => $subtitle, 'cta_label' => $label,
                'cta_url' => $url, 'image_path' => "/media/banners/{$image}.webp", 'position' => $position,
            ]);
        }
    }
}
