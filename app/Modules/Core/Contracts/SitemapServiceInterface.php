<?php

namespace App\Modules\Core\Contracts;

interface SitemapServiceInterface
{
    /**
     * Generate the sitemap index file.
     */
    public function generateIndex(): string;

    /**
     * Generate the pages sitemap (static + docs + press).
     */
    public function generatePagesSitemap(): string;

    /**
     * Generate the products sitemap for a given page.
     */
    public function generateProductsSitemap(int $page = 1): string;

    /**
     * Generate the categories sitemap.
     */
    public function generateCategoriesSitemap(): string;

    /**
     * Generate the blog posts sitemap.
     */
    public function generateBlogSitemap(): string;

    /**
     * Generate the sellers sitemap.
     */
    public function generateSellersSitemap(): string;

    /**
     * Get the number of product sitemap pages needed.
     */
    public function getProductsPageCount(): int;

    /**
     * Clear all sitemap caches.
     */
    public function clearCache(): bool;
}
