<?php

namespace Tests;

use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;

abstract class TestCase extends BaseTestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Behave like our own frontend, so the API gives us a session and a login cookie.
        $this->withHeader('Referer', 'http://localhost:5173/');
    }

    /** Puts an offer in the cart of a new customer and returns both. */
    protected function customerWithCart(int $stock = 3, int $quantity = 1, int $price = 1999): array
    {
        $user = User::factory()->create();
        $offer = Offer::factory()->stocked($stock)->create(['price_cents' => $price]);
        $this->actingAs($user)->postJson('/api/cart/items', ['offer_id' => $offer->id, 'quantity' => $quantity])->assertCreated();

        return [$user, $offer];
    }

    protected function pay(int $expectedTotal, string $outcome = 'success', ?string $attempt = null): TestResponse
    {
        return $this->postJson('/api/checkout', [
            'idempotency_key' => $attempt ?? (string) Str::uuid(),
            'expected_total_cents' => $expectedTotal,
            'payment_outcome' => $outcome,
        ]);
    }

    protected function unsoldKeys(Offer $offer): int
    {
        return DigitalKey::query()->where('offer_id', $offer->id)->whereNull('order_item_id')->count();
    }
}
