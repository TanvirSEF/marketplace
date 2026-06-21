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
        // Add missing fields to success_stories
        Schema::table('success_stories', function (Blueprint $table) {
            $table->string('location')->nullable()->after('seller_company');
            $table->string('role')->nullable()->after('title');
            $table->string('time_to_success')->nullable()->after('earnings_period');
            $table->integer('products_count')->default(0)->after('products_sold');
            $table->integer('total_sales')->default(0)->after('products_count');
            $table->text('quote')->nullable()->after('story_content');
            
            // Make seller_id nullable for standalone stories
            $table->foreignId('seller_id')->nullable()->change();
        });

        // Add recording URL to events for past events
        Schema::table('events', function (Blueprint $table) {
            $table->string('recording_url')->nullable()->after('virtual_link');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('success_stories', function (Blueprint $table) {
            $table->dropColumn([
                'location',
                'role',
                'time_to_success',
                'products_count',
                'total_sales',
                'quote',
            ]);
        });

        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn('recording_url');
        });
    }
};
