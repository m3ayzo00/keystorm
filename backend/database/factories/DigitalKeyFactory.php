<?php

namespace Database\Factories;

use App\Models\DigitalKey;
use App\Models\Offer;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<DigitalKey> */
class DigitalKeyFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        $code = DigitalKey::randomCode();

        return ['offer_id' => Offer::factory(), 'code' => $code, 'code_hash' => DigitalKey::hash($code)];
    }
}
