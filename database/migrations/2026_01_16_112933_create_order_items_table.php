<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->foreignId('product_id')->constrained()->onDelete('restrict');
            
            // Product snapshot at time of purchase
            $table->string('product_title');
            $table->string('product_slug');
            $table->text('product_description')->nullable();
            $table->string('product_image_url')->nullable();
            $table->string('product_version')->nullable();
            
            // Pricing
            $table->decimal('price', 10, 2); // Unit price at time of purchase
            $table->integer('quantity')->default(1);
            $table->decimal('subtotal', 10, 2); // price * quantity
            $table->string('currency', 3)->default('USD');
            
            // Seller information
            $table->foreignId('seller_id')->constrained('users')->onDelete('restrict');
            $table->string('seller_name');
            
            // License information (for digital products)
            $table->string('license_key')->nullable()->unique();
            $table->timestamp('license_activated_at')->nullable();
            
            // Download information
            $table->boolean('is_downloadable')->default(true);
            $table->integer('download_count')->default(0);
            $table->integer('download_limit')->nullable(); // null = unlimited
            $table->timestamp('download_expires_at')->nullable();
            
            $table->timestamps();
            
            // Indexes
            $table->index('order_id');
            $table->index('product_id');
            $table->index('seller_id');
            $table->index('license_key');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
