<?php

namespace Database\Factories;

use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Offer> */
class OfferFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'seller_id' => Seller::factory(),
            'price_cents' => fake()->numberBetween(500, 5000),
        ];
    }

    /** An offer with this many unsold keys. */
    public function stocked(int $amount): static
    {
        return $this->has(DigitalKey::factory()->count($amount), 'digitalKeys');
    }
}
