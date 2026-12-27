<?php

namespace App\Models;

use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** @property PaymentStatus $status */
#[Fillable(['order_id', 'provider', 'status', 'amount_cents', 'reference'])]
class Payment extends Model
{
    protected function casts(): array
    {
        return ['status' => PaymentStatus::class];
    }

    /** @return BelongsTo<Order, $this> */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
