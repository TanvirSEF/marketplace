<?php

namespace App\Modules\Core\Contracts;

interface DashboardServiceInterface
{
    /**
     * Get dashboard data for the authenticated user.
     */
    public function getUserDashboardData(int $userId): array;
}
