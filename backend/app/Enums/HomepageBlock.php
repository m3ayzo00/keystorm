<?php

namespace App\Enums;

/** Every block the homepage can show. Each one has its own API endpoint. */
enum HomepageBlock: string
{
    case Banners = 'banners';
    case BestSellers = 'best-sellers';
    case Deals = 'deals';
    case Trending = 'trending';
    case Platforms = 'platforms';
    case NewArrivals = 'new-arrivals';
}
