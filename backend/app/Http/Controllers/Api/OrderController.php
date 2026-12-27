<?php

namespace App\Http\Controllers\Api;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\CheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\CheckoutService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    private const PER_PAGE = 10;

    /** 201: paid. 200: this attempt was already paid. 402: the simulated payment failed. */
    public function checkout(CheckoutRequest $request, CheckoutService $checkout): JsonResponse
    {
        $order = $checkout->placeOrder(
            $request->user(),
            $request->validated('idempotency_key'),
            (int) $request->validated('expected_total_cents'),
            $request->validated('payment_outcome'),
        );

        $paid = $order->status === OrderStatus::Paid;

        return $this->withKeys($order)
            ->additional(['message' => $paid
                ? 'Payment successful. Your keys are ready.'
                : 'The simulated payment failed. Nothing was charged and your cart is still here.'])
            ->response()
            ->setStatusCode(match (true) {
                ! $paid => 402,
                $order->wasRecentlyCreated => 201,
                default => 200,
            });
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = $request->user()->orders()->with(['items.product', 'payment'])->latest()->latest('id')->paginate(self::PER_PAGE);

        return OrderResource::collection($orders);
    }

    /** Searches only the customer's own orders. Another customer's number gives a 404. */
    public function show(Request $request, string $number): OrderResource
    {
        return $this->withKeys($request->user()->orders()->where('number', $number)->firstOrFail());
    }

    private function withKeys(Order $order): OrderResource
    {
        return new OrderResource($order->load(['items.product', 'items.digitalKeys', 'payment']));
    }
}
