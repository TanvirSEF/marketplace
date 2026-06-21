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
        Schema::create('success_stories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->constrained('seller_profiles');
            $table->string('seller_name');
            $table->string('seller_avatar')->nullable();
            $table->string('seller_company')->nullable();
            $table->string('title');
            $table->text('story_content');
            $table->decimal('earnings_amount', 12, 2)->nullable();
            $table->string('earnings_period')->nullable();
            $table->integer('products_sold')->nullable();
            $table->string('featured_image')->nullable();
            $table->enum('status', ['pending', 'approved', 'rejected', 'featured'])->default('pending');
            $table->text('rejection_reason')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users');
            $table->timestamp('approved_at')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->index(['status', 'is_featured']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('success_stories');
    }
};
