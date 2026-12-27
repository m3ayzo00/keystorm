<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json(['name' => config('app.name').' API', 'documentation' => 'docs/API.md']));
