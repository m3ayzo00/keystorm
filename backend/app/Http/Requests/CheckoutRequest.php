<?php

namespace App\Http\Requests;

use App\Services\PaymentSimulator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CheckoutRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'idempotency_key' => ['required', 'uuid'],
            'expected_total_cents' => ['required', 'integer', 'min:0'],
            'payment_outcome' => ['required', Rule::in(PaymentSimulator::OUTCOMES)],
        ];
    }
}
