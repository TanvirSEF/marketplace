<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migration for License Activations Tracking
 * 
 * This table tracks each activation attempt of a license key.
 * It supports both single-use and multi-use licenses, recording
 * the domain, IP address, and timestamp of each activation.
 * 
 * @see \App\Modules\Api\Services\LicenseActivationService
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('license_activations', function (Blueprint $table) {
            $table->id();
            
            // Foreign key to order_items table
            $table->foreignId('order_item_id')
                ->constrained('order_items')
                ->cascadeOnDelete();
            
            // The license key that was activated (for audit trail if order_item is deleted)
            $table->string('license_key', 35);
            
            // Domain for domain-licensed products (optional)
            $table->string('domain')->nullable();
            
            // IP address of the activation request
            $table->ipAddress('ip_address');
            
            // User agent of the activation request (for debugging)
            $table->string('user_agent')->nullable();
            
            // Activation status: active, deactivated
            $table->enum('status', ['active', 'deactivated'])->default('active');
            
            // Timestamp when deactivated (if applicable)
            $table->timestamp('deactivated_at')->nullable();
            
            $table->timestamps();
            
            // Indexes for efficient queries
            $table->index('license_key');
            $table->index('domain');
            $table->index('status');
            $table->index(['order_item_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('license_activations');
    }
};
