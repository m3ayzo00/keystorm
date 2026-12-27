<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AddCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Http\Resources\CartResource;
use App\Models\Cart;
use App\Models\CartItem;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Every action answers with the whole cart, so the page never has to guess the new totals. */
class CartController extends Controller
{
    public function __construct(private readonly CartService $carts) {}

    public function show(Request $request): CartResource
    {
        return $this->cart($this->carts->current($request));
    }

    public function store(AddCartItemRequest $request): JsonResponse
    {
        $cart = $this->carts->currentOrNew($request);
        $this->carts->add($cart, (int) $request->validated('offer_id'), (int) $request->validated('quantity', 1));

        return $this->cart($cart)->response()->setStatusCode(201);
    }

    public function update(UpdateCartItemRequest $request, int $item): CartResource
    {
        $cartItem = $this->ownItem($request, $item);
        $this->carts->changeQuantity($cartItem, (int) $request->validated('quantity'));

        return $this->cart($cartItem->cart);
    }

    public function destroy(Request $request, int $item): CartResource
    {
        $cartItem = $this->ownItem($request, $item);
        $cartItem->delete();

        return $this->cart($cartItem->cart);
    }

    /** Looks only inside the visitor's own cart, so nobody can touch someone else's items. */
    private function ownItem(Request $request, int $itemId): CartItem
    {
        $cart = $this->carts->current($request) ?? abort(404);

        return $cart->items()->with('cart')->findOrFail($itemId);
    }

    private function cart(?Cart $cart): CartResource
    {
        return new CartResource($this->carts->load($cart));
    }
}
