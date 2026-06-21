<?php

namespace App\Modules\Core\Services;

use App\Modules\Community\Models\BlogPost;
use App\Modules\Core\Contracts\SitemapServiceInterface;
use App\Modules\Core\Http\Controllers\PressController;
use App\Modules\Product\Models\Category;
use App\Modules\Product\Models\Product;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\URL;

class SitemapService implements SitemapServiceInterface
{
    private const CACHE_TTL = 86400;

    private const PER_PAGE = 50000;

    /**
     * Generate the sitemap index file.
     */
    public function generateIndex(): string
    {
        return Cache::remember('sitemap_index', self::CACHE_TTL, function () {
            $now = Carbon::now()->toIso8601String();

            $sitemaps = [
                $this->makeSitemap('sitemap-pages.xml', $now),
                $this->makeSitemap('sitemap-products.xml', $now),
                $this->makeSitemap('sitemap-categories.xml', $now),
                $this->makeSitemap('sitemap-blog.xml', $now),
                $this->makeSitemap('sitemap-sellers.xml', $now),
            ];

            for ($i = 2; $i <= $this->getProductsPageCount(); $i++) {
                $sitemaps[] = $this->makeSitemap("sitemap-products-{$i}.xml", $now);
            }

            return $this->buildIndexXml($sitemaps);
        });
    }

    /**
     * Generate the pages sitemap (static + docs + press).
     */
    public function generatePagesSitemap(): string
    {
        return Cache::remember('sitemap_pages', self::CACHE_TTL, function () {
            $urls = array_merge(
                $this->getStaticPages(),
                $this->getDocumentationPages(),
                $this->getPressPages(),
            );

            return $this->buildXml($urls);
        });
    }

    /**
     * Generate the products sitemap for a given page.
     */
    public function generateProductsSitemap(int $page = 1): string
    {
        return Cache::remember("sitemap_products_{$page}", self::CACHE_TTL, function () use ($page) {
            $urls = Product::query()
                ->select(['slug', 'updated_at'])
                ->where('status', 'published')
                ->orderByDesc('updated_at')
                ->skip(($page - 1) * self::PER_PAGE)
                ->take(self::PER_PAGE)
                ->get()
                ->map(fn (Product $product) => $this->makeUrl(
                    '/products/'.$product->slug,
                    '0.8',
                    'weekly',
                    $product->updated_at?->toIso8601String() ?? Carbon::now()->toIso8601String()
                ))
                ->all();

            return $this->buildXml($urls);
        });
    }

    /**
     * Generate the categories sitemap.
     */
    public function generateCategoriesSitemap(): string
    {
        return Cache::remember('sitemap_categories', self::CACHE_TTL, function () {
            return $this->buildXml($this->getCategoryPages());
        });
    }

    /**
     * Generate the blog posts sitemap.
     */
    public function generateBlogSitemap(): string
    {
        return Cache::remember('sitemap_blog', self::CACHE_TTL, function () {
            return $this->buildXml($this->getBlogPages());
        });
    }

    /**
     * Generate the sellers sitemap.
     */
    public function generateSellersSitemap(): string
    {
        return Cache::remember('sitemap_sellers', self::CACHE_TTL, function () {
            return $this->buildXml($this->getSellerPages());
        });
    }

    /**
     * Get the number of product sitemap pages needed.
     */
    public function getProductsPageCount(): int
    {
        return (int) max(1, ceil(
            Product::where('status', 'published')->count() / self::PER_PAGE
        ));
    }

    /**
     * Clear all sitemap caches.
     */
    public function clearCache(): bool
    {
        Cache::forget('sitemap_index');
        Cache::forget('sitemap_pages');
        Cache::forget('sitemap_categories');
        Cache::forget('sitemap_blog');
        Cache::forget('sitemap_sellers');

        $productPages = $this->getProductsPageCount();
        for ($i = 1; $i <= $productPages; $i++) {
            Cache::forget("sitemap_products_{$i}");
        }

        return true;
    }

    private function getStaticPages(): array
    {
        $now = Carbon::now()->toIso8601String();

        return [
            $this->makeUrl('/', '1.0', 'daily', $now),
            $this->makeUrl('/products', '0.9', 'daily', $now),
            $this->makeUrl('/categories', '0.8', 'weekly', $now),
            $this->makeUrl('/popular', '0.7', 'daily', $now),
            $this->makeUrl('/new-arrivals', '0.7', 'daily', $now),
            $this->makeUrl('/best-sellers', '0.7', 'weekly', $now),
            $this->makeUrl('/about', '0.6', 'monthly', $now),
            $this->makeUrl('/blog', '0.7', 'daily', $now),
            $this->makeUrl('/events', '0.6', 'weekly', $now),
            $this->makeUrl('/success-stories', '0.6', 'monthly', $now),
            $this->makeUrl('/sellers', '0.6', 'weekly', $now),
            $this->makeUrl('/press', '0.5', 'monthly', $now),
            $this->makeUrl('/terms', '0.3', 'monthly', $now),
            $this->makeUrl('/privacy', '0.3', 'monthly', $now),
            $this->makeUrl('/cookie-policy', '0.3', 'monthly', $now),
            $this->makeUrl('/refund-policy', '0.3', 'monthly', $now),
            $this->makeUrl('/help', '0.5', 'monthly', $now),
            $this->makeUrl('/support', '0.5', 'monthly', $now),
            $this->makeUrl('/faqs', '0.5', 'monthly', $now),
            $this->makeUrl('/guidelines', '0.4', 'monthly', $now),
            $this->makeUrl('/docs', '0.6', 'weekly', $now),
        ];
    }

    private function getDocumentationPages(): array
    {
        $now = Carbon::now()->toIso8601String();

        $pages = [
            '/docs/welcome', '/docs/account', '/docs/navigation',
            '/docs/product-types', '/docs/browse', '/docs/purchase',
            '/docs/download', '/docs/licenses', '/docs/become-seller',
            '/docs/submission', '/docs/pricing', '/docs/sales',
            '/docs/api/overview', '/docs/api/auth',
            '/docs/api/purchase-verification', '/docs/api/license-activation',
            '/docs/api/rest', '/docs/api/webhooks',
        ];

        return array_map(
            fn (string $path) => $this->makeUrl($path, '0.5', 'monthly', $now),
            $pages
        );
    }

    private function getPressPages(): array
    {
        return collect(PressController::getPressReleases())
            ->map(fn (array $release) => $this->makeUrl(
                "/press/{$release['id']}",
                '0.5',
                'monthly',
                Carbon::parse($release['date'])->toIso8601String()
            ))
            ->all();
    }

    private function getCategoryPages(): array
    {
        return Category::query()
            ->select(['slug', 'updated_at'])
            ->orderByDesc('updated_at')
            ->get()
            ->map(fn (Category $category) => $this->makeUrl(
                '/category/'.$category->slug,
                '0.8',
                'weekly',
                $category->updated_at?->toIso8601String() ?? Carbon::now()->toIso8601String()
            ))
            ->all();
    }

    private function getBlogPages(): array
    {
        return BlogPost::query()
            ->select(['slug', 'published_at'])
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->orderByDesc('published_at')
            ->get()
            ->map(fn (BlogPost $post) => $this->makeUrl(
                '/blog/'.$post->slug,
                '0.7',
                'monthly',
                $post->published_at?->toIso8601String() ?? Carbon::now()->toIso8601String()
            ))
            ->all();
    }

    private function getSellerPages(): array
    {
        return SellerProfile::query()
            ->select(['id', 'updated_at'])
            ->where('status', 'approved')
            ->orderByDesc('updated_at')
            ->get()
            ->map(fn (SellerProfile $seller) => $this->makeUrl(
                '/sellers/'.$seller->id,
                '0.5',
                'monthly',
                $seller->updated_at?->toIso8601String() ?? Carbon::now()->toIso8601String()
            ))
            ->all();
    }

    private function makeUrl(string $path, string $priority, string $changefreq, string $lastmod): array
    {
        return [
            'loc' => URL::to($path),
            'priority' => $priority,
            'changefreq' => $changefreq,
            'lastmod' => $lastmod,
        ];
    }

    private function makeSitemap(string $path, string $lastmod): array
    {
        return [
            'loc' => URL::to($path),
            'lastmod' => $lastmod,
        ];
    }

    private function buildXml(array $urls): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>'."\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
        $xml .= ' xmlns:xhtml="http://www.w3.org/1999/xhtml">'."\n";

        foreach ($urls as $url) {
            $xml .= "    <url>\n";
            $xml .= '        <loc>'.$this->escape($url['loc'])."</loc>\n";
            $xml .= '        <lastmod>'.$this->escape($url['lastmod'])."</lastmod>\n";
            $xml .= '        <changefreq>'.$url['changefreq']."</changefreq>\n";
            $xml .= '        <priority>'.$url['priority']."</priority>\n";
            $xml .= "    </url>\n";
        }

        $xml .= '</urlset>';

        return $xml;
    }

    private function buildIndexXml(array $sitemaps): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>'."\n";
        $xml .= '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";

        foreach ($sitemaps as $sitemap) {
            $xml .= "    <sitemap>\n";
            $xml .= '        <loc>'.$this->escape($sitemap['loc'])."</loc>\n";
            $xml .= '        <lastmod>'.$this->escape($sitemap['lastmod'])."</lastmod>\n";
            $xml .= "    </sitemap>\n";
        }

        $xml .= '</sitemapindex>';

        return $xml;
    }

    private function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_XML1 | ENT_QUOTES, 'UTF-8');
    }
}
