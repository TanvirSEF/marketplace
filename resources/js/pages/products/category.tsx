import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Category, ProductSummary } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Package, Search } from 'lucide-react';

interface ProductCategoryPageProps {
    category: Category;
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

export default function ProductCategoryPage({
    category,
    products,
}: ProductCategoryPageProps) {
    // Guard against undefined props during SSR
    if (!category || !products) {
        return null;
    }

    // Ensure all meta values are properly defined to avoid Inertia Head component errors
    const metaDescription =
        category.description || `Browse ${category.name} products`;
    const pageTitle = `${category.name} - Dev Market`;

    return (
        <>
            <Head title={pageTitle}>
                <meta name="description" content={metaDescription} />
            </Head>

            <MarketplaceHeader />

            <div className="container py-8">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold">{category.name}</h1>
                    {category.description && (
                        <p className="mt-2 text-muted-foreground">
                            {category.description}
                        </p>
                    )}
                </div>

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
                    <Card className="mx-auto max-w-2xl p-12 text-center">
                        <div className="mb-4 flex justify-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                                <Package className="h-8 w-8 text-muted-foreground" />
                            </div>
                        </div>
                        <h2 className="mb-2 text-2xl font-semibold">
                            No products found in this category
                        </h2>
                        <p className="mb-6 text-muted-foreground">
                            We don't have any products in the {category.name}{' '}
                            category yet. Check back soon or explore other
                            categories.
                        </p>
                        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                            <Button asChild size="lg">
                                <Link href="/products" className="gap-2">
                                    <Search className="h-4 w-4" />
                                    Browse All Products
                                </Link>
                            </Button>
                            <Button asChild variant="outline" size="lg">
                                <Link href="/categories" className="gap-2">
                                    View All Categories
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </Card>
                )}
            </div>

            <MarketplaceFooter />
        </>
    );
}
