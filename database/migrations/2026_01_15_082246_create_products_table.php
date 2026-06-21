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
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('category_id')->constrained()->onDelete('restrict');
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('short_description');
            $table->longText('long_description');
            $table->json('tech_stack')->nullable(); // Array of technologies
            $table->decimal('price', 10, 2);
            $table->string('currency', 3)->default('USD');
            $table->enum('status', ['draft', 'pending_approval', 'published', 'rejected', 'disabled'])->default('draft');
            $table->string('version')->default('1.0.0');
            $table->string('main_image_url')->nullable();
            $table->json('gallery_image_urls')->nullable(); // Array of image URLs
            $table->integer('total_sales')->default(0);
            $table->decimal('average_rating', 3, 2)->default(0);
            $table->integer('rating_count')->default(0);
            $table->boolean('is_featured')->default(false);
            $table->timestamps();

            $table->index('slug');
            $table->index('seller_id');
            $table->index('category_id');
            $table->index('status');
            $table->index('is_featured');
            $table->index(['price', 'status']);
            $table->index(['average_rating', 'status']);
            
            // Only add fulltext index if not using SQLite
            if (config('database.default') !== 'sqlite') {
                $table->fullText(['title', 'short_description']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
