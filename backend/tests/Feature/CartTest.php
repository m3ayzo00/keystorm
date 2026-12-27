<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Offer;
use App\Models\User;
use Tests\TestCase;

class CartTest extends TestCase
{
    private function add(Offer $offer, int $quantity = 1, array $extra = [])
    {
        return $this->postJson('/api/cart/items', ['offer_id' => $offer->id, 'quantity' => $quantity, ...$extra]);
    }

    public function test_the_cart_starts_empty_and_looking_does_not_create_one(): void
    {
        $this->getJson('/api/cart')->assertOk()->assertExactJson(['data' => ['items' => [], 'items_count' => 0, 'total_cents' => 0, 'can_checkout' => false]]);
        $this->assertDatabaseCount('carts', 0);
    }

    public function test_a_guest_cart_is_still_there_on_the_next_request(): void
    {
        $offer = Offer::factory()->stocked(5)->create(['price_cents' => 1250]);

        $this->add($offer, 2)->assertCreated();

        $this->getJson('/api/cart')
            ->assertJsonPath('data.items_count', 2)
            ->assertJsonPath('data.total_cents', 2500)
            ->assertJsonPath('data.can_checkout', true)
            ->assertJsonPath('data.items.0.seller.name', $offer->seller->name);
    }

    public function test_a_price_sent_by_the_browser_is_ignored(): void
    {
        $offer = Offer::factory()->stocked(1)->create(['price_cents' => 5000]);

        $this->add($offer, 1, ['price_cents' => 1, 'unit_price_cents' => 1])->assertJsonPath('data.total_cents', 5000);
    }

    public function test_the_cart_always_shows_the_current_price(): void
    {
        $offer = Offer::factory()->stocked(1)->create(['price_cents' => 5000]);
        $this->add($offer);
        $offer->update(['price_cents' => 6000]);

        $this->getJson('/api/cart')->assertJsonPath('data.total_cents', 6000);
    }

    public function test_adding_the_same_offer_twice_raises_the_quantity(): void
    {
        $offer = Offer::factory()->stocked(5)->create();
        $this->add($offer);

        $this->add($offer, 2)->assertJsonCount(1, 'data.items')->assertJsonPath('data.items.0.quantity', 3);
    }

    public function test_nobody_can_add_more_than_the_stock_or_the_limit(): void
    {
        $few = Offer::factory()->stocked(2)->create();
        $many = Offer::factory()->stocked(9)->create();
        $none = Offer::factory()->create();

        $this->add($few, 3)->assertConflict()->assertJsonPath('code', 'insufficient_stock')->assertJsonPath('details.stock', 2);
        $this->add($few, 2)->assertCreated();
        $this->add($few, 1)->assertConflict();
        $this->add($many, 6)->assertUnprocessable()->assertJsonPath('code', 'quantity_limit');
        $this->add($none)->assertConflict()->assertJsonPath('code', 'out_of_stock');
        $this->add($many, 0)->assertUnprocessable();

        $this->getJson('/api/cart')->assertJsonPath('data.items_count', 2);
    }

    public function test_offers_that_are_not_for_sale_cannot_be_added(): void
    {
        $inactive = Offer::factory()->stocked(1)->create(['is_active' => false]);
        $hiddenProduct = Offer::factory()->stocked(1)->create();
        $hiddenProduct->product->update(['is_active' => false]);

        $this->add($inactive)->assertNotFound()->assertJsonPath('code', 'offer_unavailable');
        $this->add($hiddenProduct)->assertNotFound();
        $this->postJson('/api/cart/items', ['offer_id' => 999999])->assertNotFound();
    }

    public function test_quantity_can_be_changed_and_items_removed(): void
    {
        $offer = Offer::factory()->stocked(4)->create(['price_cents' => 1000]);
        $id = $this->add($offer)->json('data.items.0.id');

        $this->patchJson("/api/cart/items/{$id}", ['quantity' => 4])->assertOk()->assertJsonPath('data.total_cents', 4000);
        $this->patchJson("/api/cart/items/{$id}", ['quantity' => 5])->assertConflict();
        $this->patchJson("/api/cart/items/{$id}", ['quantity' => 0])->assertUnprocessable();
        $this->deleteJson("/api/cart/items/{$id}")->assertOk()->assertJsonCount(0, 'data.items');
        $this->deleteJson("/api/cart/items/{$id}")->assertNotFound();
    }

    public function test_nobody_can_change_the_cart_of_someone_else(): void
    {
        $item = CartItem::query()->create([
            'cart_id' => Cart::query()->create(['user_id' => User::factory()->create()->id])->id,
            'offer_id' => Offer::factory()->stocked(5)->create()->id,
            'quantity' => 1,
        ]);
        $this->add(Offer::factory()->stocked(1)->create()); // this visitor has a cart too

        $this->patchJson("/api/cart/items/{$item->id}", ['quantity' => 3])->assertNotFound();
        $this->deleteJson("/api/cart/items/{$item->id}")->assertNotFound();
        $this->assertSame(1, $item->refresh()->quantity);
    }

    public function test_the_cart_warns_when_stock_drops_later(): void
    {
        $offer = Offer::factory()->stocked(3)->create();
        $this->add($offer, 3);
        $offer->digitalKeys()->limit(2)->delete();

        $this->getJson('/api/cart')
            ->assertJsonPath('data.can_checkout', false)
            ->assertJsonPath('data.items.0.problem', 'Only 1 left. Lower the quantity to continue.')
            ->assertJsonPath('data.items.0.max_quantity', 1);
    }

    public function test_the_guest_cart_moves_into_the_account_at_login(): void
    {
        $user = User::factory()->create(['email' => 'ada@example.test', 'password' => 'secret-pass-1']);
        $shared = Offer::factory()->stocked(9)->create();
        $guestOnly = Offer::factory()->stocked(9)->create();
        $cart = Cart::query()->create(['user_id' => $user->id]);
        $cart->items()->create(['offer_id' => $shared->id, 'quantity' => 4]);
        $this->add($shared, 3);
        $this->add($guestOnly);

        $this->postJson('/api/login', ['email' => 'ada@example.test', 'password' => 'secret-pass-1'])->assertOk();

        $this->assertEquals([$shared->id => 5, $guestOnly->id => 1], $cart->items()->pluck('quantity', 'offer_id')->all());
        $this->assertDatabaseCount('carts', 1);
    }

    public function test_the_account_cart_is_hidden_after_logout(): void
    {
        $this->customerWithCart();
        $this->postJson('/api/logout')->assertNoContent();
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/cart')->assertJsonPath('data.items_count', 0);
    }

    public function test_old_guest_carts_are_cleaned_up(): void
    {
        $old = Cart::query()->create();
        Cart::query()->whereKey($old->id)->update(['updated_at' => now()->subDays(31)]);
        $recent = Cart::query()->create();

        $this->artisan('model:prune', ['--model' => [Cart::class]]);

        $this->assertModelMissing($old);
        $this->assertModelExists($recent);
    }
}
