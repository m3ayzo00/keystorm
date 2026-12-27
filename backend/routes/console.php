<?php

use App\Models\Cart;
use App\Models\Product;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Schedule::command('model:prune', ['--model' => [Cart::class]])->daily();

// Used when the container starts: fills a new database once and never touches it again.
Artisan::command('shop:seed-if-empty', function () {
    if (Product::query()->exists()) {
        $this->info('The catalogue already has products, nothing to seed.');

        return;
    }

    $this->call('db:seed', ['--force' => true]);
})->purpose('Seed the demo catalogue when the database is empty');
