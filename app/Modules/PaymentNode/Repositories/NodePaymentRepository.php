<?php

namespace App\Modules\PaymentNode\Repositories;

use App\Modules\PaymentNode\Contracts\NodePaymentRepositoryInterface;
use App\Modules\PaymentNode\Models\NodePayment;

class NodePaymentRepository implements NodePaymentRepositoryInterface
{
    public function find(int $id): ?NodePayment
    {
        return NodePayment::find($id);
    }

    public function findBySessionId(string $sessionId): ?NodePayment
    {
        return NodePayment::bySessionId($sessionId)->first();
    }

    public function findByHubOrderId(int $hubOrderId): ?NodePayment
    {
        return NodePayment::byHubOrderId($hubOrderId)->first();
    }

    public function create(array $data): NodePayment
    {
        return NodePayment::create($data);
    }

    public function update(NodePayment $payment, array $data): bool
    {
        return $payment->update($data);
    }
}
