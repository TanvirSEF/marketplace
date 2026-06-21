import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Category, ProductSummary } from '@/types';
import { Head, router } from '@inertiajs/react';

interface ProductListPageProps {
    products: {
        data: ProductSummary[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    categories: Category[];
    filters: {
        category_ids?: number[];
        min_price?: number;
        max_price?: number;
        min_rating?: number;
        tags?: string[];
        search?: string;
        sort_by?: string;
    };
}

export default function ProductListPage({ products, filters }: ProductListPageProps) {
    return (
        <>
            <Head>
                <title>Products - Dev Market</title>
                <meta
                    name="description"
                    content="Browse all products on Dev Market"
                />
            </Head>

            <MarketplaceHeader />

            <div className="container py-8">
                <h1 className="mb-6 text-3xl font-bold">Products</h1>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {products.data.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={{
                                id: product.id,
                                slug: product.slug,
                                title: product.title,
                                shortDescription: product.short_description,
                                price: product.price,
                                currency: product.currency,
                                mainImageUrl: product.main_image_url,
                                averageRating: product.average_rating ?? 0,
                                ratingCount: product.rating_count ?? 0,
                                totalSales: product.total_sales ?? 0,
                                seller: {
                                    id: product.seller.id,
                                    name: product.seller.name,
                                    avatarUrl: product.seller.avatar_url,
                                },
                                tags: product.tags ?? [],
                                isFeatured: product.is_featured,
                                isNew: product.is_new,
                            }}
                        />
                    ))}
                </div>

                {products.data.length === 0 && (
                    <div className="py-12 text-center">
                        <p className="text-muted-foreground">
                            No products found
                        </p>
                    </div>
                )}

                {/* Pagination */}
                {products.last_page > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-2">
                        {products.current_page > 1 && (
                            <Button
                                variant="outline"
                                onClick={() =>
                                    router.get(
                                        '/products',
                                        {
                                            ...filters,
                                            page: products.current_page - 1,
                                        },
                                        { preserveState: true },
                                    )
                                }
                            >
                                Previous
                            </Button>
                        )}
                        <span className="text-sm text-muted-foreground">
                            Page {products.current_page} of {products.last_page}
                            {' '}({products.total} total products)
                        </span>
                        {products.current_page < products.last_page && (
                            <Button
                                variant="outline"
                                onClick={() =>
                                    router.get(
                                        '/products',
                                        {
                                            ...filters,
                                            page: products.current_page + 1,
                                        },
                                        { preserveState: true },
                                    )
                                }
                            >
                                Next
                            </Button>
                        )}
                    </div>
                )}
            </div>

            <MarketplaceFooter />
        </>
    );
}
