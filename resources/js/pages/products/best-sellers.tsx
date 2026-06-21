import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { ProductCard } from '@/components/product-card';
import { SearchBar } from '@/components/search-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Category, ProductSummary } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Award, Filter, Grid3x3, List, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';

interface BestSellersPageProps {
    products: {
        data: ProductSummary[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    categories: Category[];
    filters: {
        search?: string;
        category_ids?: number[];
        min_price?: number;
        max_price?: number;
        min_rating?: number;
        sort_by?: string;
    };
}

type ViewMode = 'grid' | 'list';

export default function BestSellersPage({
    products,
    categories,
    filters: initialFilters,
}: BestSellersPageProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [searchQuery, setSearchQuery] = useState(initialFilters.search || '');
    const [selectedCategory, setSelectedCategory] = useState<string>(
        initialFilters.category_ids?.[0]?.toString() || 'all',
    );
    const [selectedRating, setSelectedRating] = useState<string>(
        initialFilters.min_rating?.toString() || 'all',
    );

    // Handle filter changes
    const applyFilters = () => {
        const params: Record<string, string | number | number[]> = {
            sort_by: 'popular',
        };

        if (searchQuery) params.search = searchQuery;
        if (selectedCategory !== 'all') params.category_ids = [parseInt(selectedCategory)];
        if (selectedRating !== 'all') params.min_rating = parseInt(selectedRating);

        router.get('/best-sellers', params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Reset filters
    const resetFilters = () => {
        setSearchQuery('');
        setSelectedCategory('all');
        setSelectedRating('all');
        router.get('/best-sellers', { sort_by: 'popular' }, { preserveState: true });
    };

    const hasActiveFilters =
        searchQuery || selectedCategory !== 'all' || selectedRating !== 'all';

    return (
        <>
            <Head>
                <title>Best Sellers - Dev Market</title>
                <meta
                    name="description"
                    content="Discover the best-selling digital products on Dev Market. Browse top-rated themes, plugins, scripts, and more."
                />
            </Head>

            <MarketplaceHeader />

            {/* Page Header */}
            <section className="border-b bg-muted/30 py-8 md:py-12">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
                            <Award className="h-5 w-5 text-primary" />
                            <span className="text-sm font-medium text-primary">
                                Top Rated
                            </span>
                        </div>
                        <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                            Best Sellers
                        </h1>
                        <p className="text-base text-muted-foreground md:text-lg">
                            Discover our most trusted products. These best sellers
                            have earned the confidence of thousands of customers.
                        </p>

                        {/* Search Bar */}
                        <div className="mx-auto mt-6 max-w-2xl">
                            <SearchBar
                                initialQuery={searchQuery}
                                onSearch={(query) => {
                                    setSearchQuery(query);
                                    router.get(
                                        '/best-sellers',
                                        {
                                            ...initialFilters,
                                            search: query || undefined,
                                            sort_by: 'popular',
                                        },
                                        { preserveState: true },
                                    );
                                }}
                                size="default"
                                placeholder="Search best sellers..."
                                className="w-full"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="py-8 md:py-12">
                <div className="container">
                    <div className="flex flex-col gap-6 lg:flex-row">
                        {/* Sidebar Filters - Desktop */}
                        <aside className="hidden w-64 shrink-0 lg:block">
                            <div className="sticky top-4 space-y-6">
                                <div>
                                    <h3 className="mb-3 text-sm font-semibold tracking-wider uppercase">
                                        <Filter className="mr-2 inline h-4 w-4" />
                                        Filters
                                    </h3>

                                    {/* Category Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">
                                            Category
                                        </label>
                                        <Select
                                            value={selectedCategory}
                                            onValueChange={(value) => {
                                                setSelectedCategory(value);
                                                router.get(
                                                    '/best-sellers',
                                                    {
                                                        ...initialFilters,
                                                        category_ids:
                                                            value !== 'all'
                                                                ? [parseInt(value)]
                                                                : undefined,
                                                        sort_by: 'popular',
                                                    },
                                                    { preserveState: true },
                                                );
                                            }}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Categories" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">
                                                    All Categories
                                                </SelectItem>
                                                {categories.map((category) => (
                                                    <SelectItem
                                                        key={category.id}
                                                        value={category.id.toString()}
                                                    >
                                                        {category.name} (
                                                        {category.products_count})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <Separator className="my-4" />

                                    {/* Rating Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">
                                            Minimum Rating
                                        </label>
                                        <Select
                                            value={selectedRating}
                                            onValueChange={(value) => {
                                                setSelectedRating(value);
                                                router.get(
                                                    '/best-sellers',
                                                    {
                                                        ...initialFilters,
                                                        min_rating:
                                                            value !== 'all'
                                                                ? parseInt(value)
                                                                : undefined,
                                                        sort_by: 'popular',
                                                    },
                                                    { preserveState: true },
                                                );
                                            }}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Any Rating" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">
                                                    Any Rating
                                                </SelectItem>
                                                <SelectItem value="5">
                                                    5 Stars Only
                                                </SelectItem>
                                                <SelectItem value="4">
                                                    4+ Stars
                                                </SelectItem>
                                                <SelectItem value="3">
                                                    3+ Stars
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="space-y-2">
                                    {hasActiveFilters && (
                                        <Button
                                            onClick={resetFilters}
                                            variant="outline"
                                            className="w-full"
                                        >
                                            <X className="mr-2 h-4 w-4" />
                                            Clear Filters
                                        </Button>
                                    )}
                                </div>

                                {/* Active Filters */}
                                {hasActiveFilters && (
                                    <div>
                                        <h4 className="mb-2 text-sm font-medium">
                                            Active Filters
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {searchQuery && (
                                                <Badge
                                                    variant="secondary"
                                                    className="gap-1"
                                                >
                                                    Search: {searchQuery}
                                                    <button
                                                        onClick={() => {
                                                            setSearchQuery('');
                                                            router.get(
                                                                '/best-sellers',
                                                                {
                                                                    ...initialFilters,
                                                                    search: undefined,
                                                                    sort_by: 'popular',
                                                                },
                                                                { preserveState: true },
                                                            );
                                                        }}
                                                        className="ml-1"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            )}
                                            {selectedCategory !== 'all' && (
                                                <Badge
                                                    variant="secondary"
                                                    className="gap-1"
                                                >
                                                    Category:{' '}
                                                    {
                                                        categories.find(
                                                            (c) =>
                                                                c.id.toString() ===
                                                                selectedCategory,
                                                        )?.name
                                                    }
                                                    <button
                                                        onClick={() => {
                                                            setSelectedCategory('all');
                                                            router.get(
                                                                '/best-sellers',
                                                                {
                                                                    ...initialFilters,
                                                                    category_ids: undefined,
                                                                    sort_by: 'popular',
                                                                },
                                                                { preserveState: true },
                                                            );
                                                        }}
                                                        className="ml-1"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            )}
                                            {selectedRating !== 'all' && (
                                                <Badge
                                                    variant="secondary"
                                                    className="gap-1"
                                                >
                                                    Rating: {selectedRating}+ Stars
                                                    <button
                                                        onClick={() => {
                                                            setSelectedRating('all');
                                                            router.get(
                                                                '/best-sellers',
                                                                {
                                                                    ...initialFilters,
                                                                    min_rating: undefined,
                                                                    sort_by: 'popular',
                                                                },
                                                                { preserveState: true },
                                                            );
                                                        }}
                                                        className="ml-1"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </aside>

                        {/* Main Content Area */}
                        <div className="flex-1">
                            {/* Toolbar */}
                            <div className="mb-6 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <ShoppingBag className="h-5 w-5 text-primary" />
                                    <p className="text-sm text-muted-foreground">
                                        <span className="font-semibold text-foreground">
                                            {products.total}
                                        </span>{' '}
                                        {products.total === 1
                                            ? 'best seller'
                                            : 'best sellers'}{' '}
                                        found
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    {/* Mobile Filter Toggle */}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            setShowMobileFilters(!showMobileFilters)
                                        }
                                        className="lg:hidden"
                                    >
                                        <SlidersHorizontal className="mr-2 h-4 w-4" />
                                        Filters
                                    </Button>

                                    {/* View Mode Toggle */}
                                    <div className="hidden items-center gap-1 rounded-lg border p-1 sm:flex">
                                        <Button
                                            variant={
                                                viewMode === 'grid'
                                                    ? 'secondary'
                                                    : 'ghost'
                                            }
                                            size="sm"
                                            onClick={() => setViewMode('grid')}
                                            className="h-8 w-8 p-0"
                                        >
                                            <Grid3x3 className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant={
                                                viewMode === 'list'
                                                    ? 'secondary'
                                                    : 'ghost'
                                            }
                                            size="sm"
                                            onClick={() => setViewMode('list')}
                                            className="h-8 w-8 p-0"
                                        >
                                            <List className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {/* Mobile Filters Dropdown */}
                            {showMobileFilters && (
                                <div className="mb-6 rounded-lg border bg-card p-4 lg:hidden">
                                    <div className="space-y-4">
                                        {/* Category Filter */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">
                                                Category
                                            </label>
                                            <Select
                                                value={selectedCategory}
                                                onValueChange={(value) => {
                                                    setSelectedCategory(value);
                                                    router.get(
                                                        '/best-sellers',
                                                        {
                                                            ...initialFilters,
                                                            category_ids:
                                                                value !== 'all'
                                                                    ? [parseInt(value)]
                                                                    : undefined,
                                                            sort_by: 'popular',
                                                        },
                                                        { preserveState: true },
                                                    );
                                                }}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="All Categories" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">
                                                        All Categories
                                                    </SelectItem>
                                                    {categories.map((category) => (
                                                        <SelectItem
                                                            key={category.id}
                                                            value={category.id.toString()}
                                                        >
                                                            {category.name} (
                                                            {category.products_count})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Rating Filter */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">
                                                Minimum Rating
                                            </label>
                                            <Select
                                                value={selectedRating}
                                                onValueChange={(value) => {
                                                    setSelectedRating(value);
                                                    router.get(
                                                        '/best-sellers',
                                                        {
                                                            ...initialFilters,
                                                            min_rating:
                                                                value !== 'all'
                                                                    ? parseInt(value)
                                                                    : undefined,
                                                            sort_by: 'popular',
                                                        },
                                                        { preserveState: true },
                                                    );
                                                }}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Any Rating" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">
                                                        Any Rating
                                                    </SelectItem>
                                                    <SelectItem value="5">
                                                        5 Stars Only
                                                    </SelectItem>
                                                    <SelectItem value="4">
                                                        4+ Stars
                                                    </SelectItem>
                                                    <SelectItem value="3">
                                                        3+ Stars
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-2">
                                            {hasActiveFilters && (
                                                <Button
                                                    onClick={resetFilters}
                                                    variant="outline"
                                                    className="flex-1"
                                                >
                                                    <X className="mr-2 h-4 w-4" />
                                                    Clear
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Products Grid/List */}
                            {products.data.length > 0 ? (
                                <div
                                    className={`grid gap-6 ${
                                        viewMode === 'grid'
                                            ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                                            : 'grid-cols-1'
                                    }`}
                                >
                                    {products.data.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={{
                                                id: product.id,
                                                slug: product.slug,
                                                title: product.title,
                                                shortDescription:
                                                    product.short_description,
                                                price: product.price,
                                                currency: product.currency,
                                                mainImageUrl: product.main_image_url,
                                                averageRating: product.average_rating,
                                                ratingCount: product.rating_count,
                                                totalSales: product.total_sales,
                                                seller: {
                                                    id: product.seller.id,
                                                    name: product.seller.name,
                                                    avatarUrl:
                                                        product.seller.avatar_url,
                                                },
                                                tags: product.tags || [],
                                                isFeatured: product.is_featured,
                                                isNew: product.is_new,
                                            }}
                                            variant={
                                                viewMode === 'list' ? 'compact' : 'default'
                                            }
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-lg border border-dashed p-12 text-center">
                                    <Award className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                                    <p className="mb-2 text-lg font-semibold">
                                        No best sellers found
                                    </p>
                                    <p className="mb-4 text-sm text-muted-foreground">
                                        Try adjusting your filters or search query
                                    </p>
                                    {hasActiveFilters && (
                                        <Button
                                            onClick={resetFilters}
                                            variant="outline"
                                        >
                                            Clear Filters
                                        </Button>
                                    )}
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
                                                    '/best-sellers',
                                                    {
                                                        ...initialFilters,
                                                        page: products.current_page - 1,
                                                        sort_by: 'popular',
                                                    },
                                                    { preserveState: true },
                                                )
                                            }
                                        >
                                            Previous
                                        </Button>
                                    )}
                                    <span className="text-sm text-muted-foreground">
                                        Page {products.current_page} of{' '}
                                        {products.last_page}
                                    </span>
                                    {products.current_page < products.last_page && (
                                        <Button
                                            variant="outline"
                                            onClick={() =>
                                                router.get(
                                                    '/best-sellers',
                                                    {
                                                        ...initialFilters,
                                                        page: products.current_page + 1,
                                                        sort_by: 'popular',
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
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-t bg-muted/30 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <h2 className="mb-4 text-2xl font-bold md:text-3xl">
                            Looking for something specific?
                        </h2>
                        <p className="mb-6 text-muted-foreground">
                            Browse all products or use our advanced search to find
                            exactly what you need
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <Button asChild size="lg">
                                <Link href="/products">Browse All Products</Link>
                            </Button>
                            <Button asChild variant="outline" size="lg">
                                <Link href="/products/search">Advanced Search</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
