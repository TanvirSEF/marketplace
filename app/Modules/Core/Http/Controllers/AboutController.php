<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Contracts\AboutServiceInterface;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    /**
     * Display the about us page.
     */
    public function index(AboutServiceInterface $aboutService): Response
    {
        $stats = $aboutService->getPlatformStats();

        return Inertia::render('about', [
            'stats' => $stats,
        ]);
    }
}
