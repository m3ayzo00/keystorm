<?php

namespace App\Services;

use App\Enums\PaymentStatus;
use Illuminate\Support\Str;

/**
 * Pretends to be a payment provider. No card details exist anywhere in this project:
 * the customer chooses whether the pretend payment works or fails.
 */
class PaymentSimulator
{
    public const PROVIDER = 'simulated';

    public const OUTCOMES = ['success', 'failure'];

    /** @return array{status: PaymentStatus, reference: string} */
    public function pay(string $outcome): array
    {
        return [
            'status' => $outcome === 'success' ? PaymentStatus::Succeeded : PaymentStatus::Failed,
            'reference' => 'SIM-'.Str::upper(Str::random(12)),
        ];
    }
}
