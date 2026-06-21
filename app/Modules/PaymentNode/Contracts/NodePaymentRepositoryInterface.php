<?php

namespace App\Modules\PaymentNode\Contracts;

use App\Modules\PaymentNode\Models\NodePayment;

interface NodePaymentRepositoryInterface
{
    public function find(int $id): ?NodePayment;

    public function findBySessionId(string $sessionId): ?NodePayment;

    public function findByHubOrderId(int $hubOrderId): ?NodePayment;

    public function create(array $data): NodePayment;

    public function update(NodePayment $payment, array $data): bool;
}
