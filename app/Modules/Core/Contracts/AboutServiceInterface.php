<?php

namespace App\Modules\Core\Contracts;

interface AboutServiceInterface
{
    /**
     * Get platform statistics for the about page.
     *
     * @return array{
     *     products: int,
     *     creators: int,
     *     customers: int,
     *     countries: int,
     *     totalEarnings: string,
     *     itemsSold: int
     * }
     */
    public function getPlatformStats(): array;
}
