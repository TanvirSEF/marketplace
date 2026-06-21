<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Services\SitemapService;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    public function __construct(
        private readonly SitemapService $sitemapService
    ) {}

    /**
     * Serve the sitemap index.
     */
    public function index(): Response
    {
        return $this->xmlResponse($this->sitemapService->generateIndex());
    }

    /**
     * Serve the pages sitemap (static + docs + press).
     */
    public function pages(): Response
    {
        return $this->xmlResponse($this->sitemapService->generatePagesSitemap());
    }

    /**
     * Serve the products sitemap (page 1).
     */
    public function products(): Response
    {
        return $this->xmlResponse($this->sitemapService->generateProductsSitemap(1));
    }

    /**
     * Serve the products sitemap (page N).
     */
    public function productsPage(int $page): Response
    {
        return $this->xmlResponse($this->sitemapService->generateProductsSitemap($page));
    }

    /**
     * Serve the categories sitemap.
     */
    public function categories(): Response
    {
        return $this->xmlResponse($this->sitemapService->generateCategoriesSitemap());
    }

    /**
     * Serve the blog posts sitemap.
     */
    public function blog(): Response
    {
        return $this->xmlResponse($this->sitemapService->generateBlogSitemap());
    }

    /**
     * Serve the sellers sitemap.
     */
    public function sellers(): Response
    {
        return $this->xmlResponse($this->sitemapService->generateSellersSitemap());
    }

    private function xmlResponse(string $xml): Response
    {
        return new Response($xml, 200, [
            'Content-Type' => 'application/xml',
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }
}
