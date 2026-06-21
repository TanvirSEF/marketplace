<?php

namespace App\Modules\Core\Console;

use App\Modules\Core\Services\SitemapService;
use Illuminate\Console\Command;

class GenerateSitemapCommand extends Command
{
    protected $signature = 'sitemap:generate {--clear : Clear the sitemap cache without regenerating}';

    protected $description = 'Generate or clear the XML sitemap cache';

    public function handle(SitemapService $sitemapService): int
    {
        if ($this->option('clear')) {
            $sitemapService->clearCache();
            $this->info('All sitemap caches cleared.');

            return self::SUCCESS;
        }

        $sitemapService->clearCache();
        $this->info('Regenerating all sitemaps...');

        $pages = $sitemapService->generatePagesSitemap();
        $pagesCount = substr_count($pages, '<url>');

        $productPages = $sitemapService->getProductsPageCount();
        $productsCount = 0;
        for ($i = 1; $i <= $productPages; $i++) {
            $productsCount += substr_count($sitemapService->generateProductsSitemap($i), '<url>');
        }

        $categories = $sitemapService->generateCategoriesSitemap();
        $categoriesCount = substr_count($categories, '<url>');

        $blog = $sitemapService->generateBlogSitemap();
        $blogCount = substr_count($blog, '<url>');

        $sellers = $sitemapService->generateSellersSitemap();
        $sellersCount = substr_count($sellers, '<url>');

        $sitemapService->generateIndex();

        $total = $pagesCount + $productsCount + $categoriesCount + $blogCount + $sellersCount;
        $sitemapFileCount = 4 + $productPages;

        $this->info("Sitemaps generated successfully:");
        $this->newLine();
        $this->line("  <info>Pages:</info>       {$pagesCount} URLs");
        $this->line("  <info>Products:</info>    {$productsCount} URLs ({$productPages} file(s))");
        $this->line("  <info>Categories:</info>  {$categoriesCount} URLs");
        $this->line("  <info>Blog:</info>        {$blogCount} URLs");
        $this->line("  <info>Sellers:</info>     {$sellersCount} URLs");
        $this->newLine();
        $this->line("  <comment>Total: {$total} URLs across {$sitemapFileCount} sitemap file(s)</comment>");

        return self::SUCCESS;
    }
}
