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
            // Add purchase_code for verification API
            $table->string('purchase_code')->nullable()->unique()->after('license_key');
            
            // Add license type (regular or extended)
            $table->enum('license_type', ['regular', 'extended'])->default('regular')->after('purchase_code');
            
            // Add support expiration date
            $table->timestamp('support_until')->nullable()->after('download_expires_at');
            
            // Add refunded timestamp for invalidation
            $table->timestamp('refunded_at')->nullable()->after('support_until');
            
            // Add index for faster lookups
            $table->index('purchase_code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropIndex(['purchase_code']);
            $table->dropColumn([
                'purchase_code',
                'license_type',
                'support_until',
                'refunded_at',
            ]);
        });
    }
};
