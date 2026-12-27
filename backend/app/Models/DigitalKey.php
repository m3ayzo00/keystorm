<?php

namespace App\Models;

use Database\Factories\DigitalKeyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A fictional activation key. A key without an order item is still for sale.
 * The code is encrypted in the database and hidden from automatic JSON output.
 */
#[Fillable(['offer_id', 'order_item_id', 'code', 'code_hash', 'sold_at'])]
#[Hidden(['code', 'code_hash'])]
class DigitalKey extends Model
{
    /** @use HasFactory<DigitalKeyFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['code' => 'encrypted', 'sold_at' => 'datetime'];
    }

    public static function hash(string $code): string
    {
        return hash('sha256', $code);
    }

    /** Example: DEMO-7KQ2M-XW9PB-4TRNC. The prefix makes clear that it is not a real key. */
    public static function randomCode(): string
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $groups = [];

        for ($group = 0; $group < 3; $group++) {
            $groups[] = implode('', array_map(fn () => $alphabet[random_int(0, 31)], range(1, 5)));
        }

        return 'DEMO-'.implode('-', $groups);
    }

    /** @return Builder<DigitalKey> */
    public static function stockPerOffer(): Builder
    {
        return self::query()
            ->whereNull('order_item_id')
            ->groupBy('offer_id')
            ->select('offer_id')
            ->selectRaw('count(*) as stock');
    }

    /** @return BelongsTo<Offer, $this> */
    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
    }

    /** @return BelongsTo<OrderItem, $this> */
    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }
}
