<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** What the marketplace sells: products, and the offers that sellers make for them. */
return new class extends Migration
{
    public function up(): void
    {
        // Two PostgreSQL extensions that let the search find "Minecraft" when someone types "Minecrft".
        DB::statement('CREATE EXTENSION IF NOT EXISTS pg_trgm');
        DB::statement('CREATE EXTENSION IF NOT EXISTS fuzzystrmatch');

        Schema::create('platforms', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60);
            $table->string('slug', 60)->unique();
            $table->unsignedSmallInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('regions', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60);
            $table->string('slug', 60)->unique();
            $table->string('activation_note');
            $table->unsignedSmallInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('sellers', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80);
            $table->string('slug', 80)->unique();
            $table->decimal('rating', 3, 1); // 0.0 to 10.0
            $table->unsignedInteger('sales_count')->default(0);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('platform_id')->constrained()->restrictOnDelete();
            $table->foreignId('region_id')->constrained()->restrictOnDelete();
            $table->string('title', 160);
            $table->string('slug', 180)->unique();
            $table->string('search_title', 180); // lowercase title without accents or punctuation
            $table->string('type', 20);          // see App\Enums\ProductType
            $table->text('description');
            $table->jsonb('languages');
            $table->string('publisher', 120);
            $table->string('cover_path');
            $table->unsignedInteger('original_price_cents')->nullable(); // for the discount badge
            $table->unsignedInteger('popularity')->default(0);
            $table->unsignedInteger('units_sold')->default(0);
            $table->date('released_on');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'popularity']);
            $table->index(['is_active', 'units_sold']);
            $table->index(['is_active', 'released_on']);
            $table->index(['is_active', 'created_at']);
        });

        DB::statement('CREATE INDEX products_search_title_trgm ON products USING gin (search_title gin_trgm_ops)');

        Schema::create('offers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('seller_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('price_cents');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['product_id', 'seller_id']); // one offer per seller for each product
        });

        DB::statement('ALTER TABLE offers ADD CONSTRAINT offers_price_positive CHECK (price_cents > 0)');
        DB::statement('ALTER TABLE sellers ADD CONSTRAINT sellers_rating_range CHECK (rating BETWEEN 0 AND 10)');
    }

    public function down(): void
    {
        Schema::dropIfExists('offers');
        Schema::dropIfExists('products');
        Schema::dropIfExists('sellers');
        Schema::dropIfExists('regions');
        Schema::dropIfExists('platforms');
    }
};
