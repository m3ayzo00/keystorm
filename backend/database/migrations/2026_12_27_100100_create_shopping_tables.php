<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Everything between "add to cart" and "here is your key". */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('carts', function (Blueprint $table) {
            $table->id();
            // Empty for guests: their session remembers the cart id.
            $table->foreignId('user_id')->nullable()->unique()->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->index('updated_at');
        });

        Schema::create('cart_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cart_id')->constrained()->cascadeOnDelete();
            $table->foreignId('offer_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('quantity');
            $table->timestamps();

            $table->unique(['cart_id', 'offer_id']);
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('number', 20)->unique();
            $table->string('status', 20); // see App\Enums\OrderStatus
            $table->unsignedInteger('total_cents');
            $table->uuid('idempotency_key');
            $table->timestamps();

            // The same checkout attempt can never create two orders.
            $table->unique(['user_id', 'idempotency_key']);
            $table->index(['user_id', 'created_at']);
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('offer_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            // Copies, so an old order still reads correctly after the catalogue changes.
            $table->string('product_title', 160);
            $table->string('platform_name', 60);
            $table->string('region_name', 60);
            $table->string('seller_name', 80);
            $table->unsignedInteger('unit_price_cents');
            $table->unsignedSmallInteger('quantity');
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('provider', 20);
            $table->string('status', 20); // see App\Enums\PaymentStatus
            $table->unsignedInteger('amount_cents');
            $table->string('reference', 40)->unique();
            $table->timestamps();
        });

        Schema::create('digital_keys', function (Blueprint $table) {
            $table->id();
            $table->foreignId('offer_id')->constrained()->restrictOnDelete();
            $table->foreignId('order_item_id')->nullable()->constrained()->restrictOnDelete();
            $table->text('code');                     // encrypted
            $table->string('code_hash', 64)->unique(); // encrypted text always differs, so uniqueness needs a hash
            $table->timestamp('sold_at')->nullable();
            $table->timestamps();
        });

        DB::statement('CREATE INDEX digital_keys_available ON digital_keys (offer_id, id) WHERE order_item_id IS NULL');
        DB::statement('ALTER TABLE digital_keys ADD CONSTRAINT digital_keys_sold_together CHECK ((order_item_id IS NULL) = (sold_at IS NULL))');
        DB::statement('ALTER TABLE cart_items ADD CONSTRAINT cart_items_quantity_positive CHECK (quantity > 0)');
        DB::statement('ALTER TABLE order_items ADD CONSTRAINT order_items_quantity_positive CHECK (quantity > 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('digital_keys');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('cart_items');
        Schema::dropIfExists('carts');
    }
};
