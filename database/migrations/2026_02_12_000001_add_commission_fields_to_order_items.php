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
        Schema::table('order_items', function (Blueprint $table) {
            $table->decimal('platform_fee', 10, 2)->default(0)->after('subtotal');
            $table->decimal('seller_earnings', 10, 2)->default(0)->after('platform_fee');
            $table->decimal('commission_percentage', 5, 2)->default(0)->after('seller_earnings');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn(['platform_fee', 'seller_earnings', 'commission_percentage']);
        });
    }
};
