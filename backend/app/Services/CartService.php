<?php

namespace App\Services;

use App\Exceptions\ShopException;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Offer;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * The shopping cart. It stores only which offer and how many.
 * Prices and stock are read from the database every time the cart is shown.
 */
class CartService
{
    public const MAX_PER_OFFER = 5;

    private const SESSION_KEY = 'cart_id';

    /** A customer's cart belongs to the account; a guest's cart is remembered by the session. */
    public function current(Request $request): ?Cart
    {
        if ($user = $request->user()) {
            return $user->cart()->first();
        }

        $cartId = $request->hasSession() ? $request->session()->get(self::SESSION_KEY) : null;

        return $cartId ? Cart::query()->whereNull('user_id')->find($cartId) : null;
    }

    public function currentOrNew(Request $request): Cart
    {
        if ($cart = $this->current($request)) {
            return $cart;
        }

        if ($user = $request->user()) {
            return Cart::query()->createOrFirst(['user_id' => $user->id]);
        }

        if (! $request->hasSession()) {
            throw new ShopException('A cart needs a browser session.', 'session_required', 400);
        }

        $cart = Cart::query()->create();
        $request->session()->put(self::SESSION_KEY, $cart->id);

        return $cart;
    }

    /** The cart lines with everything needed to show live prices and stock. */
    public function load(?Cart $cart): Cart
    {
        $cart ??= new Cart;

        return $cart->exists
            ? $cart->load(['items' => fn ($items) => $items->orderBy('id')->with([
                'offer' => fn ($offer) => $offer->withStock()->with(['seller', 'product.platform', 'product.region']),
            ])])
            : $cart->setRelation('items', $cart->newCollection());
    }

    public function add(Cart $cart, int $offerId, int $quantity): void
    {
        DB::transaction(function () use ($cart, $offerId, $quantity) {
            // Locking the cart makes two quick clicks wait for each other.
            Cart::query()->lockForUpdate()->findOrFail($cart->id);

            $item = $cart->items()->firstOrNew(['offer_id' => $offerId], ['quantity' => 0]);
            $item->quantity += $quantity;
            $this->ensureAvailable($offerId, $item->quantity);
            $item->save();
        });
    }

    public function changeQuantity(CartItem $item, int $quantity): void
    {
        $this->ensureAvailable($item->offer_id, $quantity);
        $item->update(['quantity' => $quantity]);
    }

    /** After login or registration the guest cart moves into the account. */
    public function moveGuestCartTo(User $user, Request $request): void
    {
        $guestCartId = $request->session()->pull(self::SESSION_KEY);
        $guestCart = $guestCartId ? Cart::query()->whereNull('user_id')->with('items')->whereKey($guestCartId)->first() : null;

        if (! $guestCart) {
            return;
        }

        DB::transaction(function () use ($guestCart, $user) {
            $cart = Cart::query()->createOrFirst(['user_id' => $user->id]);

            foreach ($guestCart->items as $guestItem) {
                $item = $cart->items()->firstOrNew(['offer_id' => $guestItem->offer_id], ['quantity' => 0]);
                // Too many for the current stock is fine here: the cart page shows a warning.
                $item->quantity = min($item->quantity + $guestItem->quantity, self::MAX_PER_OFFER);
                $item->save();
            }

            $guestCart->delete();
        });
    }

    private function ensureAvailable(int $offerId, int $quantity): void
    {
        $offer = Offer::query()->withStock()->with('product')->find($offerId);

        if (! $offer || ! $offer->isForSale()) {
            throw new ShopException('This offer is no longer available.', 'offer_unavailable', 404);
        }
        if ($offer->stock === 0) {
            throw new ShopException('This offer is out of stock.', 'out_of_stock', 409, ['stock' => 0]);
        }
        if ($quantity > self::MAX_PER_OFFER) {
            throw new ShopException('You can buy up to '.self::MAX_PER_OFFER.' keys per offer.', 'quantity_limit', 422, ['max' => self::MAX_PER_OFFER]);
        }
        if ($quantity > $offer->stock) {
            throw new ShopException("Only {$offer->stock} left from this seller.", 'insufficient_stock', 409, ['stock' => $offer->stock]);
        }
    }
}
