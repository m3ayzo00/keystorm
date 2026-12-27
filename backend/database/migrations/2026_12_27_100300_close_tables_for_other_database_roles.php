<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Supabase can offer the tables of a database directly to browsers. This shop never uses that: everything goes
 * through the Laravel API. With "row level security" on and no rules, only the owner of the tables (Laravel) can
 * read or change them. Call this again in every migration that adds a table.
 */
return new class extends Migration
{
    public function up(): void
    {
        $this->setRowLevelSecurity('ENABLE');
    }

    public function down(): void
    {
        $this->setRowLevelSecurity('DISABLE');
    }

    private function setRowLevelSecurity(string $action): void
    {
        foreach (DB::select("SELECT quote_ident(tablename) AS name FROM pg_tables WHERE schemaname = 'public'") as $table) {
            DB::statement("ALTER TABLE {$table->name} {$action} ROW LEVEL SECURITY");
        }
    }
};
