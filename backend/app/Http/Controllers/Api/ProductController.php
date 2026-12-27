<?php

namespace App\Http\Controllers\Api;

use App\Enums\ProductType;
use App\Http\Controllers\Controller;
use App\Http\Requests\BrowseProductsRequest;
use App\Http\Requests\SearchRequest;
use App\Http\Resources\OfferResource;
use App\Http\Resources\PlatformResource;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductResource;
use App\Http\Resources\RegionResource;
use App\Models\Region;
use App\Services\CatalogueService;
use App\Services\HomepageService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    public function __construct(private readonly CatalogueService $catalogue) {}

    public function index(BrowseProductsRequest $request): AnonymousResourceCollection
    {
        $result = $this->catalogue->browse($request->filters());

        return ProductResource::collection($result['products'])
            ->additional(['meta' => ['corrected' => $result['corrected']]]);
    }

    public function search(SearchRequest $request): AnonymousResourceCollection
    {
        $result = $this->catalogue->suggest($request->validated('q'), (int) $request->validated('limit', 6));

        return ProductResource::collection($result['products'])
            ->additional(['meta' => ['corrected' => $result['corrected']]]);
    }

    public function show(string $product): ProductDetailResource
    {
        return new ProductDetailResource($this->catalogue->find($product));
    }

    public function offers(string $product): AnonymousResourceCollection
    {
        return OfferResource::collection($this->catalogue->offersFor($this->catalogue->find($product)));
    }

    /** The options for the filter sidebar. */
    public function filters(HomepageService $homepage): JsonResponse
    {
        $regions = Region::query()
            ->withCount(['products' => fn (Builder $products) => $products->where('is_active', true)])
            ->orderBy('position')
            ->get();

        return response()->json(['data' => [
            'platforms' => PlatformResource::collection($homepage->platforms()),
            'regions' => RegionResource::collection($regions),
            'types' => array_map(fn (ProductType $type) => ['value' => $type->value, 'label' => $type->label()], ProductType::cases()),
        ]]);
    }
}
