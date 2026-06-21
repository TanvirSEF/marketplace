<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Response;

class RobotsTxtController extends Controller
{
    public function __invoke(): Response
    {
        $content = "User-agent: *\n";
        $content .= "Allow: /\n";
        $content .= "\n";
        $content .= "Disallow: /admin/\n";
        $content .= "Disallow: /api/\n";
        $content .= "Disallow: /seller/\n";
        $content .= "Disallow: /dashboard\n";
        $content .= "Disallow: /settings\n";
        $content .= "Disallow: /checkout\n";
        $content .= "Disallow: /order-items/\n";
        $content .= "Disallow: /orders/\n";
        $content .= "Disallow: /become-seller\n";
        $content .= "Disallow: /login\n";
        $content .= "Disallow: /register\n";
        $content .= "Disallow: /forgot-password\n";
        $content .= "Disallow: /reset-password\n";
        $content .= "Disallow: /verify-email\n";
        $content .= "Disallow: /user/\n";
        $content .= "Disallow: /two-factor\n";
        $content .= "\n";
        $content .= 'Sitemap: '.url('/sitemap.xml')."\n";

        return new Response($content, 200, [
            'Content-Type' => 'text/plain',
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }
}
