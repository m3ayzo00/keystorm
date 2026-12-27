<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Exceptions\ShopException;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Turns a cart into an order.
 *
 * Everything runs in one database transaction: if any step fails, nothing is saved.
 * Two locks prevent double sales:
 *  - the cart row, so one customer cannot check out twice at the same moment;
 *  - the offer rows, so two customers who want the last key wait for each other.
 */
class CheckoutService
{
    public function __construct(private readonly PaymentSimulator $payments) {}

    /**
     * @param  string  $idempotencyKey  unique per checkout attempt; repeating it returns the first order
     * @param  int  $expectedTotalCents  the total the customer saw. Used only to stop if it changed, never as the price.
     */
    public function placeOrder(User $user, string $idempotencyKey, int $expectedTotalCents, string $paymentOutcome): Order
    {
        return DB::transaction(function () use ($user, $idempotencyKey, $expectedTotalCents, $paymentOutcome) {
            $cart = Cart::query()->where('user_id', $user->id)->lockForUpdate()->first();

            // Checked after taking the lock, so a second click sees the order made by the first.
            $previous = $user->orders()->where('idempotency_key', $idempotencyKey)->first();
            if ($previous) {
                return $previous;
            }

            $items = $cart ? $cart->items()->orderBy('offer_id')->get() : collect();
            if ($items->isEmpty()) {
                throw new ShopException('Your cart is empty.', 'cart_empty', 422);
            }

            $offers = $this->lockOffers($items);
            $total = $items->sum(fn (CartItem $item) => $offers[$item->offer_id]->price_cents * $item->quantity);

            if ($total !== $expectedTotalCents) {
                throw new ShopException('A price changed while you were checking out. Review the new total.', 'price_changed', 409, ['total_cents' => $total]);
            }

            $payment = $this->payments->pay($paymentOutcome);
            $paid = $payment['status'] === PaymentStatus::Succeeded;

            $order = Order::query()->create([
                'user_id' => $user->id,
                'number' => 'KS-'.Str::upper(Str::random(10)),
                'status' => $paid ? OrderStatus::Paid : OrderStatus::PaymentFailed,
                'total_cents' => $total,
                'idempotency_key' => $idempotencyKey,
            ]);
            $order->payment()->create([
                'provider' => PaymentSimulator::PROVIDER,
                'amount_cents' => $total,
                ...$payment,
            ]);

            foreach ($items as $item) {
                $offer = $offers[$item->offer_id];
                $orderItem = $this->copyToOrder($order, $offer, $item->quantity);

                if ($paid) {
                    $this->allocateKeys($orderItem, $offer);
                }
            }

            // After a failed payment the cart stays, so the customer can try again.
            if ($paid) {
                $this->countSales($order);
                $cart->items()->delete();
            }

            return $order;
        });
    }

    /**
     * Locks the offers in a fixed order (by id), so two checkouts can never block each other forever.
     *
     * @param  Collection<int, CartItem>  $items
     * @return Collection<int, Offer> keyed by offer id
     */
    private function lockOffers(Collection $items): Collection
    {
        $offers = Offer::query()
            ->whereKey($items->pluck('offer_id'))
            ->orderBy('id')
            ->lockForUpdate()
            ->with(['seller', 'product.platform', 'product.region'])
            ->get()
            ->keyBy('id');

        foreach ($items as $item) {
            $offer = $offers->get($item->offer_id);

            if (! $offer || ! $offer->isForSale()) {
                throw new ShopException('An item in your cart is no longer for sale. Remove it to continue.', 'offer_unavailable');
            }

            // Counted after the lock, so no other checkout can take these keys any more.
            $stock = $offer->digitalKeys()->whereNull('order_item_id')->count();
            if ($stock < $item->quantity) {
                throw new ShopException(
                    $stock === 0
                        ? "{$offer->product->title} from {$offer->seller->name} just sold out. Remove it to continue."
                        : "Only {$stock} left of {$offer->product->title} from {$offer->seller->name}.",
                    'insufficient_stock',
                    409,
                    ['offer_id' => $offer->id, 'stock' => $stock],
                );
            }
        }

        return $offers;
    }

    private function copyToOrder(Order $order, Offer $offer, int $quantity): OrderItem
    {
        return $order->items()->create([
            'offer_id' => $offer->id,
            'product_id' => $offer->product_id,
            'product_title' => $offer->product->title,
            'platform_name' => $offer->product->platform->name,
            'region_name' => $offer->product->region->name,
            'seller_name' => $offer->seller->name,
            'unit_price_cents' => $offer->price_cents,
            'quantity' => $quantity,
        ]);
    }

    /** Also in a fixed order (by product), for the same reason as the offers. */
    private function countSales(Order $order): void
    {
        $sales = $order->items()->groupBy('product_id')->orderBy('product_id')->selectRaw('product_id, sum(quantity) as sold')->pluck('sold', 'product_id');

        foreach ($sales as $productId => $sold) {
            Product::query()->whereKey($productId)->increment('units_sold', (int) $sold);
        }
    }

    private function allocateKeys(OrderItem $orderItem, Offer $offer): void
    {
        $keyIds = $offer->digitalKeys()
            ->whereNull('order_item_id')
            ->orderBy('id')
            ->limit($orderItem->quantity)
            ->pluck('id');

        $allocated = DigitalKey::query()
            ->whereKey($keyIds)
            ->whereNull('order_item_id')
            ->update(['order_item_id' => $orderItem->id, 'sold_at' => now()]);

        // The locks make this impossible. If it ever happens, cancel everything instead of under-delivering.
        if ($allocated !== $orderItem->quantity) {
            throw new ShopException('The keys could not be reserved. Nothing was charged, please try again.', 'allocation_failed');
        }
    }
}
