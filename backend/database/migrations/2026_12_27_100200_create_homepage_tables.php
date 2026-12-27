<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** The homepage is data: change these rows and the page changes, without a new release. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('homepage_sections', function (Blueprint $table) {
            $table->id();
            $table->string('block', 40)->unique(); // see App\Enums\HomepageBlock
            $table->string('title', 80);
            $table->string('subtitle', 160)->nullable();
            $table->unsignedSmallInteger('item_limit')->default(10);
            $table->unsignedSmallInteger('position')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('homepage_banners', function (Blueprint $table) {
            $table->id();
            $table->string('eyebrow', 60);
            $table->string('title', 80);
            $table->string('subtitle', 160);
            $table->string('cta_label', 40);
            $table->string('cta_url', 200); // a path inside the shop, e.g. /store?sort=discount
            $table->string('image_path');
            $table->unsignedSmallInteger('position')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('homepage_banners');
        Schema::dropIfExists('homepage_sections');
    }
};
