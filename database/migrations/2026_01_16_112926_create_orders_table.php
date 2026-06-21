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
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique(); // e.g., ORD-2026-0001
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            
            // Order totals
            $table->decimal('subtotal', 10, 2); // Items total before tax
            $table->decimal('tax', 10, 2)->default(0); // Tax amount
            $table->decimal('total', 10, 2); // Grand total
            $table->string('currency', 3)->default('USD');
            
            // Order status
            $table->enum('status', [
                'pending',      // Order created, payment pending
                'processing',   // Payment received, processing order
                'completed',    // Order completed, products delivered
                'failed',       // Payment or processing failed
                'refunded',     // Order refunded
                'cancelled'     // Order cancelled
            ])->default('pending');
            
            // Payment information
            $table->string('payment_method')->nullable(); // stripe, paypal, etc.
            $table->string('payment_intent_id')->nullable(); // Stripe payment intent
            $table->string('transaction_id')->nullable(); // Payment provider transaction ID
            $table->timestamp('paid_at')->nullable();
            
            // Billing information
            $table->string('billing_name');
            $table->string('billing_email');
            $table->string('billing_address');
            $table->string('billing_city');
            $table->string('billing_state');
            $table->string('billing_postal_code');
            $table->string('billing_country');
            
            // Additional data
            $table->json('metadata')->nullable(); // Extra order data
            $table->text('notes')->nullable(); // Internal notes
            
            $table->timestamps();
            
            // Indexes
            $table->index('order_number');
            $table->index('user_id');
            $table->index('status');
            $table->index('created_at');
            $table->index(['user_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
