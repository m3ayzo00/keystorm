<?php

namespace Tests\Unit;

use App\Models\Product;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class ProductTest extends TestCase
{
    #[DataProvider('discounts')]
    public function test_discount_is_rounded_down_and_never_invented(?int $price, ?int $original, ?int $expected): void
    {
        $product = (new Product)->forceFill(['starting_price_cents' => $price, 'original_price_cents' => $original]);

        $this->assertSame($expected, $product->discountPercent());
    }

    /** @return array<string, array{int|null, int|null, int|null}> */
    public static function discounts(): array
    {
        return [
            'half price' => [1000, 2000, 50],
            'rounded down' => [1001, 2000, 49],
            'same price' => [2000, 2000, null],
            'more expensive' => [2500, 2000, null],
            'less than one percent' => [1999, 2000, null],
            'sold out' => [null, 2000, null],
            'no original price' => [1000, null, null],
        ];
    }
}
