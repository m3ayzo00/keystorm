<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->firstOrCreate(
            ['email' => 'demo@keystorm.test'],
            ['name' => 'Demo Player', 'password' => 'demo-pass-2027'],
        );
    }
}
