<?php

namespace App\Http\Requests;

use App\Enums\ProductType;
use App\Services\CatalogueService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Lists are sent as comma-separated values: ?platforms=steam,xbox */
class BrowseProductsRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        foreach (['platforms', 'regions', 'types'] as $list) {
            if (is_string($this->query($list))) {
                $this->merge([$list => array_values(array_filter(explode(',', $this->query($list))))]);
            }
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'platforms' => ['array', 'max:20'],
            'platforms.*' => ['string', 'max:60'],
            'regions' => ['array', 'max:20'],
            'regions.*' => ['string', 'max:60'],
            'types' => ['array', 'max:10'],
            'types.*' => [Rule::enum(ProductType::class)],
            'min_price' => ['nullable', 'numeric', 'min:0', 'max:100000'],
            'max_price' => ['nullable', 'numeric', 'min:0', 'max:100000', Rule::when($this->filled('min_price') && is_numeric($this->min_price), 'gte:min_price')],
            'in_stock' => ['boolean'],
            'sort' => ['nullable', Rule::in(CatalogueService::SORTS)],
            'page' => ['integer', 'min:1', 'max:100000'],
            'per_page' => ['integer', 'min:1', 'max:50'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['max_price.gte' => 'The maximum price must be at least the minimum price.'];
    }

    /** @return array<string, mixed> */
    public function filters(): array
    {
        $filters = $this->safe()->except('page');

        foreach (['min_price', 'max_price'] as $price) {
            if (isset($filters[$price])) {
                $filters[$price] = (float) $filters[$price];
            }
        }
        if (isset($filters['per_page'])) {
            $filters['per_page'] = (int) $filters['per_page'];
        }

        return $filters;
    }
}
