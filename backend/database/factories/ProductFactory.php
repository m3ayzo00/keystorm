<?php

namespace Database\Factories;

use App\Enums\ProductType;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Region;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Product> */
class ProductFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        $title = fake()->unique()->words(3, true);

        return [
            'platform_id' => Platform::factory(),
            'region_id' => Region::factory(),
            'title' => $title,
            'slug' => Str::slug($title),
            'type' => ProductType::Game,
            'description' => fake()->sentence(12),
            'languages' => ['English'],
            'publisher' => fake()->company(),
            'cover_path' => '/media/covers/example.webp',
            'original_price_cents' => 5999,
            'popularity' => fake()->numberBetween(1, 1000),
            'units_sold' => fake()->numberBetween(1, 1000),
            'released_on' => fake()->dateTimeBetween('-5 years'),
        ];
    }
}
