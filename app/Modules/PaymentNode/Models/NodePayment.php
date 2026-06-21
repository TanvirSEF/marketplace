<?php

namespace App\Modules\PaymentNode\Models;

use Database\Factories\NodePaymentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NodePayment extends Model
{
    use HasFactory;

    protected $table = 'node_payments';

    protected static function newFactory()
    {
        return NodePaymentFactory::new();
    }

    protected $fillable = [
        'hub_order_id',
        'session_id',
        'gateway',
        'amount',
        'currency',
        'product_title',
        'product_id',
        'customer_email',
        'customer_name',
        'return_url',
        'cancel_url',
        'webhook_url',
        'status',
        'payment_id',
        'transaction_id',
        'paid_at',
        'metadata',
        'hub_payload',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'paid_at' => 'datetime',
        'metadata' => 'array',
        'hub_payload' => 'array',
    ];

    public function scopeByGateway($query, string $gateway)
    {
        return $query->where('gateway', $gateway);
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeByHubOrderId($query, int $hubOrderId)
    {
        return $query->where('hub_order_id', $hubOrderId);
    }

    public function scopeBySessionId($query, string $sessionId)
    {
        return $query->where('session_id', $sessionId);
    }

    public function isCompleted(): bool
    {
        return $this->status === 'completed';
    }

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function markCompleted(string $paymentId, string $transactionId): void
    {
        $this->update([
            'status' => 'completed',
            'payment_id' => $paymentId,
            'transaction_id' => $transactionId,
            'paid_at' => now(),
        ]);
    }

    public function markFailed(): void
    {
        $this->update(['status' => 'failed']);
    }

    public function markRefunded(): void
    {
        $this->update(['status' => 'refunded']);
    }
}
