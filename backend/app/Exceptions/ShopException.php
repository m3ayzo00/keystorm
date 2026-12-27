<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Contracts\Debug\ShouldntReport;
use Illuminate\Http\JsonResponse;

/**
 * A business rule said no (out of stock, price changed...).
 * Laravel calls render() by itself, so services can simply throw this.
 * ShouldntReport keeps these expected situations out of the error log.
 */
class ShopException extends Exception implements ShouldntReport
{
    /** @param array<string, mixed> $details */
    public function __construct(
        string $message,
        public readonly string $errorCode,
        public readonly int $status = 409,
        public readonly array $details = [],
    ) {
        parent::__construct($message);
    }

    public function render(): JsonResponse
    {
        return response()->json([
            'message' => $this->getMessage(),
            'code' => $this->errorCode,
            'details' => (object) $this->details,
        ], $this->status);
    }
}
