<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DatabaseAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_table_is_closed_for_other_database_roles(): void
    {
        $open = DB::table('pg_tables')->where('schemaname', 'public')->where('rowsecurity', false)->pluck('tablename');

        $this->assertSame([], $open->all());
    }
}
