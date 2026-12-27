<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([CatalogueSeeder::class, HomepageSeeder::class]);

        // A shared account with a known password must never exist on a public website.
        if (app()->environment('local', 'testing')) {
            $this->call(DemoUserSeeder::class);
        }
    }
}
