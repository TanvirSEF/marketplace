import { CategoryCard, CategoryCardData } from '@/components/category-card';
import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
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
import { cn } from '@/lib/utils';
import { Category } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    Code2,
    Database,
    FileCode,
    Grid3x3,
    List,
    LucideIcon,
    Palette,
    Plug,
    SlidersHorizontal,
    Smartphone,
    X,
} from 'lucide-react';
import { useState } from 'react';

interface CategoriesPageProps {
    categories: Category[];
    parentCategories: Category[];
    filters: {
        search?: string;
        parent_id?: number;
        sort_by?: string;
    };
}

type ViewMode = 'grid' | 'list';
type SortOption = 'name_asc' | 'name_desc' | 'products_asc' | 'products_desc';

export default function CategoriesPage({
    categories,
    parentCategories,
    filters: initialFilters,
}: CategoriesPageProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [searchQuery, setSearchQuery] = useState(initialFilters.search || '');
    const [selectedParent, setSelectedParent] = useState<string>(
        initialFilters.parent_id?.toString() || 'all',
    );
    const [sortBy, setSortBy] = useState<SortOption>(
        (initialFilters.sort_by as SortOption) || 'name_asc',
    );

    // Map category icons
    const categoryIcons: Record<string, LucideIcon> = {
        wordpress: Code2,
        'php-scripts': FileCode,
        mobile: Smartphone,
        plugins: Plug,
        javascript: Code2,
        'html5-css3': Palette,
        databases: Database,
        css: Palette,
        'html-templates': FileCode,
    };

    // Handle filter changes
    const applyFilters = () => {
        const params: Record<string, string> = {};

        if (searchQuery) params.search = searchQuery;
        if (selectedParent !== 'all') params.parent_id = selectedParent;
        if (sortBy !== 'name_asc') params.sort_by = sortBy;

        router.get('/categories', params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Reset filters
    const resetFilters = () => {
        setSearchQuery('');
        setSelectedParent('all');
        setSortBy('name_asc');
        router.get('/categories', {}, { preserveState: true });
    };

    const hasActiveFilters =
        searchQuery || selectedParent !== 'all' || sortBy !== 'name_asc';

    // Transform categories to CategoryCardData
    const categoryData: CategoryCardData[] = categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        products_count: cat.products_count,
        imageUrl: cat.image_url,
    }));

    return (
        <>
            <Head>
                <title>Browse Categories - Dev Market</title>
                <meta
                    name="description"
                    content="Browse all product categories. Find WordPress themes, PHP scripts, mobile apps, plugins and more."
                />
            </Head>

            <MarketplaceHeader />

            {/* Page Header */}
            <section className="border-b bg-muted/30 py-8 md:py-12">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                            Browse Categories
                        </h1>
                        <p className="text-base text-muted-foreground md:text-lg">
                            Explore thousands of products across{' '}
                            {categories.length} categories
                        </p>

                        {/* Search Bar */}
                        <div className="mx-auto mt-6 max-w-2xl">
                            <SearchBar
                                initialQuery={searchQuery}
                                onSearch={(query) => {
                                    setSearchQuery(query);
                                    applyFilters();
                                }}
                                size="default"
                                placeholder="Search categories..."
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
                                        Filters
                                    </h3>

                                    {/* Parent Category Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">
                                            Parent Category
                                        </label>
                                        <Select
                                            value={selectedParent}
                                            onValueChange={setSelectedParent}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Categories" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">
                                                    All Categories
                                                </SelectItem>
                                                {parentCategories.map(
                                                    (parent) => (
                                                        <SelectItem
                                                            key={parent.id}
                                                            value={parent.id.toString()}
                                                        >
                                                            {parent.name}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <Separator className="my-4" />

                                    {/* Sort By */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">
                                            Sort By
                                        </label>
                                        <Select
                                            value={sortBy}
                                            onValueChange={(val) =>
                                                setSortBy(val as SortOption)
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="name_asc">
                                                    Name (A-Z)
                                                </SelectItem>
                                                <SelectItem value="name_desc">
                                                    Name (Z-A)
                                                </SelectItem>
                                                <SelectItem value="products_desc">
                                                    Most Products
                                                </SelectItem>
                                                <SelectItem value="products_asc">
                                                    Least Products
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="space-y-2">
                                    <Button
                                        onClick={applyFilters}
                                        className="w-full"
                                    >
                                        Apply Filters
                                    </Button>
                                    {hasActiveFilters && (
                                        <Button
                                            onClick={resetFilters}
                                            variant="outline"
                                            className="w-full"
                                        >
                                            Reset Filters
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
                                                        onClick={() =>
                                                            setSearchQuery('')
                                                        }
                                                        className="ml-1"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            )}
                                            {selectedParent !== 'all' && (
                                                <Badge
                                                    variant="secondary"
                                                    className="gap-1"
                                                >
                                                    Parent:{' '}
                                                    {
                                                        parentCategories.find(
                                                            (c) =>
                                                                c.id.toString() ===
                                                                selectedParent,
                                                        )?.name
                                                    }
                                                    <button
                                                        onClick={() =>
                                                            setSelectedParent(
                                                                'all',
                                                            )
                                                        }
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
                                    <p className="text-sm text-muted-foreground">
                                        <span className="font-semibold text-foreground">
                                            {categoryData.length}
                                        </span>{' '}
                                        {categoryData.length === 1
                                            ? 'category'
                                            : 'categories'}{' '}
                                        found
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    {/* Mobile Filter Toggle */}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            setShowMobileFilters(
                                                !showMobileFilters,
                                            )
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
                                        {/* Parent Category Filter */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">
                                                Parent Category
                                            </label>
                                            <Select
                                                value={selectedParent}
                                                onValueChange={
                                                    setSelectedParent
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="All Categories" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">
                                                        All Categories
                                                    </SelectItem>
                                                    {parentCategories.map(
                                                        (parent) => (
                                                            <SelectItem
                                                                key={parent.id}
                                                                value={parent.id.toString()}
                                                            >
                                                                {parent.name}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Sort By */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">
                                                Sort By
                                            </label>
                                            <Select
                                                value={sortBy}
                                                onValueChange={(val) =>
                                                    setSortBy(val as SortOption)
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="name_asc">
                                                        Name (A-Z)
                                                    </SelectItem>
                                                    <SelectItem value="name_desc">
                                                        Name (Z-A)
                                                    </SelectItem>
                                                    <SelectItem value="products_desc">
                                                        Most Products
                                                    </SelectItem>
                                                    <SelectItem value="products_asc">
                                                        Least Products
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-2">
                                            <Button
                                                onClick={applyFilters}
                                                className="flex-1"
                                            >
                                                Apply
                                            </Button>
                                            {hasActiveFilters && (
                                                <Button
                                                    onClick={resetFilters}
                                                    variant="outline"
                                                    className="flex-1"
                                                >
                                                    Reset
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Categories Grid/List */}
                            {categoryData.length > 0 ? (
                                <div
                                    className={cn(
                                        'grid gap-6',
                                        viewMode === 'grid'
                                            ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                                            : 'grid-cols-1',
                                    )}
                                >
                                    {categoryData.map((category) => (
                                        <CategoryCard
                                            key={category.id}
                                            category={category}
                                            icon={categoryIcons[category.slug]}
                                            variant={
                                                viewMode === 'list'
                                                    ? 'default'
                                                    : 'grid'
                                            }
                                            className="w-full"
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-lg border border-dashed p-12 text-center">
                                    <p className="mb-2 text-lg font-semibold">
                                        No categories found
                                    </p>
                                    <p className="mb-4 text-sm text-muted-foreground">
                                        Try adjusting your filters or search
                                        query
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
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-t bg-muted/30 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <h2 className="mb-4 text-2xl font-bold md:text-3xl">
                            Can't find what you're looking for?
                        </h2>
                        <p className="mb-6 text-muted-foreground">
                            Browse all products or use our advanced search to
                            find exactly what you need
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <Button asChild size="lg">
                                <Link href="/products">
                                    Browse All Products
                                </Link>
                            </Button>
                            <Button asChild variant="outline" size="lg">
                                <Link href="/search">Advanced Search</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
