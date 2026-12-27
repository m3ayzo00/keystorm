<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BannerResource;
use App\Http\Resources\HomepageSectionResource;
use App\Http\Resources\PlatformResource;
use App\Http\Resources\ProductResource;
use App\Services\HomepageService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class HomepageController extends Controller
{
    public function __construct(private readonly HomepageService $homepage) {}

    /** Which blocks to show and in what order. The content comes from the endpoints below. */
    public function index(): AnonymousResourceCollection
    {
        return HomepageSectionResource::collection($this->homepage->sections());
    }

    public function banners(): AnonymousResourceCollection
    {
        return BannerResource::collection($this->homepage->banners());
    }

    public function bestSellers(): AnonymousResourceCollection
    {
        return ProductResource::collection($this->homepage->bestSellers());
    }

    public function deals(): AnonymousResourceCollection
    {
        return ProductResource::collection($this->homepage->deals());
    }

    public function trending(): AnonymousResourceCollection
    {
        return ProductResource::collection($this->homepage->trending());
    }

    public function newArrivals(): AnonymousResourceCollection
    {
        return ProductResource::collection($this->homepage->newArrivals());
    }

    public function platforms(): AnonymousResourceCollection
    {
        return PlatformResource::collection($this->homepage->platforms());
    }
}
