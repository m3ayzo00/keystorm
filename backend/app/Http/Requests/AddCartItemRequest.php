<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** There is no price field on purpose: the server looks up the price itself. */
class AddCartItemRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'offer_id' => ['required', 'integer', 'min:1'],
            'quantity' => ['integer', 'min:1', 'max:100'],
        ];
    }
}
