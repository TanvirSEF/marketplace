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
        // Only create if table doesn't exist
        if (!Schema::hasTable('seller_transactions')) {
            Schema::create('seller_transactions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('seller_id')->constrained('users')->onDelete('cascade');
                $table->enum('type', ['sale', 'refund', 'payout', 'adjustment'])->default('sale');
                $table->decimal('amount', 10, 2)->default(0);
                $table->string('currency', 3)->default('USD');
                $table->enum('status', ['pending', 'completed', 'failed', 'cancelled'])->default('completed');
                $table->string('description')->nullable();
                $table->string('reference_type')->nullable();
                $table->unsignedBigInteger('reference_id')->nullable();
                $table->unsignedBigInteger('order_item_id')->nullable();
                $table->unsignedBigInteger('payout_id')->nullable();
                $table->timestamp('processed_at')->nullable();
                $table->json('metadata')->nullable();
                $table->timestamps();

                $table->index(['seller_id', 'type']);
                $table->index(['seller_id', 'status']);
                $table->index(['seller_id', 'created_at']);
                $table->index(['reference_type', 'reference_id']);
            });
        }

        // Add settings column to seller_profiles if it doesn't exist
        if (Schema::hasTable('seller_profiles') && !Schema::hasColumn('seller_profiles', 'settings')) {
            Schema::table('seller_profiles', function (Blueprint $table) {
                $table->json('settings')->nullable()->after('notes');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('seller_transactions');

        if (Schema::hasTable('seller_profiles') && Schema::hasColumn('seller_profiles', 'settings')) {
            Schema::table('seller_profiles', function (Blueprint $table) {
                $table->dropColumn('settings');
            });
        }
    }
};
