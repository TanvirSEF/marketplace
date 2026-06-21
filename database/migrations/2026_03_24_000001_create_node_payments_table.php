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
        Schema::create('node_payments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('hub_order_id');
            $table->string('session_id')->nullable();
            $table->string('gateway', 20);
            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('USD');
            $table->string('product_title')->nullable();
            $table->unsignedBigInteger('product_id')->nullable();
            $table->string('customer_email')->nullable();
            $table->string('customer_name')->nullable();
            $table->string('return_url')->nullable();
            $table->string('cancel_url')->nullable();
            $table->string('webhook_url');
            $table->enum('status', ['pending', 'processing', 'completed', 'failed', 'refunded'])->default('pending');
            $table->string('payment_id')->nullable();
            $table->string('transaction_id')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->json('metadata')->nullable();
            $table->json('hub_payload')->nullable();
            $table->timestamps();

            $table->index('hub_order_id');
            $table->index('session_id');
            $table->index('status');
            $table->index('gateway');
            $table->index(['hub_order_id', 'gateway']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('node_payments');
    }
};
