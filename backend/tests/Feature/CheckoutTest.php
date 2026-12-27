<?php

namespace Tests\Feature;

use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    public function test_a_paid_order_delivers_keys_and_empties_the_cart(): void
    {
        [$user, $offer] = $this->customerWithCart(stock: 3, quantity: 2, price: 1500);
        $soldBefore = $offer->product->units_sold;

        $response = $this->pay(3000)
            ->assertCreated()
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.total_cents', 3000)
            ->assertJsonPath('data.payment.provider', 'simulated')
            ->assertJsonCount(2, 'data.items.0.keys');

        $this->assertMatchesRegularExpression('/^DEMO-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}$/', $response->json('data.items.0.keys.0'));
        $this->assertNotSame($response->json('data.items.0.keys.0'), $response->json('data.items.0.keys.1'));
        $this->assertSame(1, $this->unsoldKeys($offer));
        $this->assertSame($soldBefore + 2, $offer->product->refresh()->units_sold);
        $this->assertSame(0, $user->cart->items()->count());
    }

    public function test_a_failed_payment_keeps_the_cart_and_gives_no_keys(): void
    {
        [$user, $offer] = $this->customerWithCart(stock: 2, price: 1500);

        $response = $this->pay(1500, 'failure')->assertStatus(402)->assertJsonPath('data.status', 'payment_failed')->assertJsonCount(0, 'data.items.0.keys');

        $this->assertSame(2, $this->unsoldKeys($offer));
        $this->assertSame(1, $user->cart->items()->count());
        $this->getJson('/api/orders/'.$response->json('data.number'))->assertOk()->assertJsonCount(0, 'data.items.0.keys');

        $this->pay(1500)->assertCreated(); // trying again works
    }

    public function test_sending_the_same_checkout_twice_creates_one_order(): void
    {
        [, $offer] = $this->customerWithCart(stock: 3, price: 1500);
        $attempt = (string) Str::uuid();

        $first = $this->pay(1500, attempt: $attempt)->assertCreated();
        $second = $this->pay(1500, attempt: $attempt)->assertOk();

        $this->assertSame($first->json('data.number'), $second->json('data.number'));
        $this->assertSame($first->json('data.items.0.keys'), $second->json('data.items.0.keys'));
        $this->assertDatabaseCount('orders', 1);
        $this->assertSame(2, $this->unsoldKeys($offer));
    }

    public function test_the_same_attempt_id_from_another_customer_is_a_separate_order(): void
    {
        $attempt = (string) Str::uuid();
        $this->customerWithCart(price: 1500);
        $first = $this->pay(1500, attempt: $attempt)->assertCreated();
        $this->customerWithCart(price: 1700);
        $second = $this->pay(1700, attempt: $attempt)->assertCreated();

        $this->assertNotSame($first->json('data.number'), $second->json('data.number'));
    }

    public function test_checkout_stops_when_the_price_changed(): void
    {
        [, $offer] = $this->customerWithCart(price: 1500);
        $offer->update(['price_cents' => 1800]);

        $this->pay(1500)->assertConflict()->assertJsonPath('code', 'price_changed')->assertJsonPath('details.total_cents', 1800);
        $this->assertDatabaseCount('orders', 0);
        $this->pay(1800)->assertCreated()->assertJsonPath('data.total_cents', 1800);
    }

    public function test_an_invented_total_never_becomes_the_price(): void
    {
        $this->customerWithCart(price: 1500);

        $this->pay(1)->assertConflict()->assertJsonPath('code', 'price_changed');
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_checkout_stops_when_stock_ran_out(): void
    {
        [$user, $offer] = $this->customerWithCart(stock: 2, quantity: 2, price: 1500);
        $second = Offer::factory()->stocked(1)->create(['price_cents' => 1000]);
        $this->postJson('/api/cart/items', ['offer_id' => $second->id]);
        $second->digitalKeys()->delete();

        $this->pay(4000)->assertConflict()->assertJsonPath('code', 'insufficient_stock')->assertJsonPath('details.stock', 0);

        // Nothing at all was saved, also not for the offer that was in stock.
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('payments', 0);
        $this->assertSame(2, $this->unsoldKeys($offer));
        $this->assertSame(2, $user->cart->items()->count());
    }

    public function test_checkout_needs_items_and_valid_input(): void
    {
        $this->actingAs(User::factory()->create());

        $this->pay(0)->assertUnprocessable()->assertJsonPath('code', 'cart_empty');
        $this->postJson('/api/checkout', ['payment_outcome' => 'maybe'])
            ->assertUnprocessable()->assertJsonValidationErrors(['idempotency_key', 'expected_total_cents', 'payment_outcome']);
    }

    public function test_the_last_key_is_sold_once(): void
    {
        [, $offer] = $this->customerWithCart(stock: 1, price: 1500);
        $late = User::factory()->create();
        $late->cart()->create()->items()->create(['offer_id' => $offer->id, 'quantity' => 1]);

        $this->pay(1500)->assertCreated();
        $this->actingAs($late)->pay(1500)->assertConflict()->assertJsonPath('code', 'insufficient_stock');
    }

    public function test_an_offer_that_left_the_shop_cannot_be_bought(): void
    {
        [, $offer] = $this->customerWithCart(price: 1500);
        $offer->update(['is_active' => false]);

        $this->pay(1500)->assertConflict()->assertJsonPath('code', 'offer_unavailable');
    }

    public function test_keys_are_encrypted_and_hidden_by_default(): void
    {
        $key = DigitalKey::factory()->create();
        $stored = DB::table('digital_keys')->value('code');

        $this->assertStringNotContainsString($key->code, $stored);
        $this->assertStringStartsWith('DEMO-', $key->refresh()->code);
        $this->assertArrayNotHasKey('code', $key->toArray());
    }

    public function test_customers_only_see_their_own_orders(): void
    {
        $this->customerWithCart(price: 1500);
        $number = $this->pay(1500)->json('data.number');
        $this->getJson("/api/orders/{$number}")->assertOk()->assertJsonCount(1, 'data.items.0.keys');

        $this->actingAs(User::factory()->create());
        $this->getJson("/api/orders/{$number}")->assertNotFound()->assertExactJson(['message' => 'Not found.']);
        $this->getJson('/api/orders')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_the_order_list_is_paged_newest_first_and_without_keys(): void
    {
        $user = User::factory()->create();
        for ($i = 1; $i <= 11; $i++) {
            Order::query()->create(['user_id' => $user->id, 'number' => "KS-{$i}", 'status' => 'paid', 'total_cents' => 100, 'idempotency_key' => (string) Str::uuid()]);
        }

        $response = $this->actingAs($user)->getJson('/api/orders')
            ->assertJsonCount(10, 'data')->assertJsonPath('data.0.number', 'KS-11')->assertJsonPath('meta.total', 11);
        $this->assertStringNotContainsString('keys', $response->getContent());
    }

    public function test_an_old_order_keeps_its_details_when_the_catalogue_changes(): void
    {
        [, $offer] = $this->customerWithCart(price: 1500);
        $title = $offer->product->title;
        $number = $this->pay(1500)->json('data.number');
        $offer->product->update(['title' => 'Renamed']);
        $offer->update(['price_cents' => 9999]);

        $this->getJson("/api/orders/{$number}")
            ->assertJsonPath('data.items.0.title', $title)->assertJsonPath('data.items.0.unit_price_cents', 1500);
    }
}
