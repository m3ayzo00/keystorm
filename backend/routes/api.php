<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\HomepageController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

// Public pages. They are the same for everyone, so they need no session and set no cookies.
Route::withoutMiddleware(EnsureFrontendRequestsAreStateful::class)->group(function () {
    // Homepage: /homepage lists the blocks, every block has its own endpoint.
    Route::get('/homepage', [HomepageController::class, 'index']);
    Route::get('/banners', [HomepageController::class, 'banners']);
    Route::get('/best-sellers', [HomepageController::class, 'bestSellers']);
    Route::get('/deals', [HomepageController::class, 'deals']);
    Route::get('/trending', [HomepageController::class, 'trending']);
    Route::get('/new-arrivals', [HomepageController::class, 'newArrivals']);
    Route::get('/platforms', [HomepageController::class, 'platforms']);

    // Catalogue
    Route::get('/filters', [ProductController::class, 'filters']);
    Route::get('/search', [ProductController::class, 'search']);
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{product}', [ProductController::class, 'show']);
    Route::get('/products/{product}/offers', [ProductController::class, 'offers']);
});

// Cart, for guests and customers
Route::get('/cart', [CartController::class, 'show']);
Route::post('/cart/items', [CartController::class, 'store']);
Route::patch('/cart/items/{item}', [CartController::class, 'update'])->whereNumber('item');
Route::delete('/cart/items/{item}', [CartController::class, 'destroy'])->whereNumber('item');

// Accounts
Route::middleware('throttle:auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Customers only
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/checkout', [OrderController::class, 'checkout'])->middleware('throttle:checkout');
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{number}', [OrderController::class, 'show']);
});
