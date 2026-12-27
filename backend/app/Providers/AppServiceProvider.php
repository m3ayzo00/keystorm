<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // While developing, complain about N+1 queries and misspelled attributes.
        Model::shouldBeStrict(! $this->app->isProduction());

        $limit = fn (string $name) => Limit::perMinute(config("shop.rate_limits.{$name}"));
        $visitor = fn (Request $request) => $request->user()->id ?? $request->ip();

        RateLimiter::for('api', fn (Request $request) => $limit('api')->by($visitor($request)));
        RateLimiter::for('checkout', fn (Request $request) => $limit('checkout')->by($visitor($request)));

        // Slows down password guessing, both from one address and against one account.
        RateLimiter::for('auth', fn (Request $request) => [
            $limit('auth')->by('address:'.$request->ip()),
            $limit('auth')->by('account:'.Str::lower($request->string('email')->toString())),
        ]);
    }
}
