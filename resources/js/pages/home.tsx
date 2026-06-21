import { CategoryCard, CategoryCardData } from '@/components/category-card';
import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { ProductCard, ProductCardData } from '@/components/product-card';
import { SearchBar } from '@/components/search-bar';
import { Button } from '@/components/ui/button';
import { Category, ProductSummary } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    Clock,
    Code2,
    Database,
    FileCode,
    LucideIcon,
    Palette,
    Plug,
    ShoppingBag,
    Smartphone,
    Sparkles,
    Star,
    TrendingUp,
    Users,
    Zap,
} from 'lucide-react';

interface HomePageProps {
    categories: Category[];
    featuredProducts: ProductSummary[];
}

export default function HomePage({
    categories,
    featuredProducts,
}: HomePageProps) {
    // Map category icons
    const categoryIcons: Record<string, LucideIcon> = {
        wordpress: Code2,
        'php-scripts': FileCode,
        mobile: Smartphone,
        plugins: Plug,
        javascript: Code2,
        'html5-css3': Palette,
        databases: Database,
    };

    // Mock data for initial render (will be replaced by backend data)
    const mockCategories: CategoryCardData[] = categories.length
        ? categories.map((cat) => ({
              id: cat.id,
              name: cat.name,
              slug: cat.slug,
              description: cat.description,
              products_count: cat.products_count,
              imageUrl: cat.image_url,
          }))
        : [
              {
                  id: 1,
                  name: 'WordPress',
                  slug: 'wordpress',
                  description: 'Themes, plugins and tools for WordPress',
                  products_count: 15234,
              },
              {
                  id: 2,
                  name: 'PHP Scripts',
                  slug: 'php-scripts',
                  description: 'Complete PHP applications and scripts',
                  products_count: 8456,
              },
              {
                  id: 3,
                  name: 'Mobile',
                  slug: 'mobile',
                  description: 'iOS and Android app templates',
                  products_count: 5678,
              },
              {
                  id: 4,
                  name: 'JavaScript',
                  slug: 'javascript',
                  description: 'React, Vue, Angular and more',
                  products_count: 4532,
              },
              {
                  id: 5,
                  name: 'Plugins',
                  slug: 'plugins',
                  description: 'Extensions and add-ons',
                  products_count: 3421,
              },
              {
                  id: 6,
                  name: 'HTML5 & CSS3',
                  slug: 'html5-css3',
                  description: 'Frontend templates and components',
                  products_count: 2345,
              },
          ];

    const mockProducts: ProductCardData[] =
        featuredProducts.length > 0
            ? featuredProducts.map((product) => ({
                  id: product.id,
                  slug: product.slug,
                  title: product.title,
                  shortDescription: product.short_description,
                  price: product.price,
                  currency: product.currency,
                  mainImageUrl: product.main_image_url,
                  demoUrl: product.demo_url,
                  averageRating: product.average_rating,
                  ratingCount: product.rating_count,
                  totalSales: product.total_sales,
                  seller: {
                      id: product.seller.id,
                      name: product.seller.name,
                      avatarUrl: product.seller.avatar_url,
                  },
                  tags: product.tags ?? [],
                  isFeatured: product.is_featured,
                  isNew: product.is_new,
              }))
            : [];

    return (
        <>
            <Head>
                <title>DevMarket - Code Scripts & Plugins Marketplace</title>
                <meta
                    name="description"
                    content="Thousands of code scripts & plugins for every website build. From WordPress themes to mobile apps, find everything you need."
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-16 md:py-24">
                <div className="relative z-10 container">
                    <div className="mx-auto max-w-4xl text-center">
                        <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                            Thousands of code scripts & plugins
                            <span className="block text-primary">
                                for every website build
                            </span>
                        </h1>
                        <p className="mb-8 text-base text-muted-foreground md:text-lg">
                            Get the code you need to build amazing websites.
                            From WordPress themes to mobile apps, find
                            everything you need in one place.
                        </p>

                        {/* Search Bar */}
                        <SearchBar
                            size="lg"
                            placeholder="Search for scripts, plugins, themes..."
                            className="mx-auto max-w-2xl"
                        />

                        {/* Popular Searches */}
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
                            <span className="text-muted-foreground">
                                Popular:
                            </span>
                            {[
                                'WordPress',
                                'React',
                                'PHP Scripts',
                                'Mobile Apps',
                                'Admin Templates',
                            ].map((term) => (
                                <Button
                                    key={term}
                                    variant="outline"
                                    size="sm"
                                    className="h-7 rounded-full"
                                    asChild
                                >
                                    <Link href={`/products/search?q=${encodeURIComponent(term)}`}>
                                        {term}
                                    </Link>
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Background decoration */}
                <div className="absolute inset-0 -z-10 opacity-20">
                    <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
                    <div className="absolute top-1/3 right-1/4 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
                </div>
            </section>

            {/* Stats Section */}
            <section className="border-b bg-muted/30 py-8">
                <div className="container">
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <div className="text-center">
                            <div className="mb-1 flex items-center justify-center">
                                <ShoppingBag className="mr-2 h-5 w-5 text-primary" />
                                <div className="text-2xl font-bold md:text-3xl">
                                    15,000+
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Products
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-1 flex items-center justify-center">
                                <Users className="mr-2 h-5 w-5 text-primary" />
                                <div className="text-2xl font-bold md:text-3xl">
                                    8,500+
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Creators
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-1 flex items-center justify-center">
                                <Star className="mr-2 h-5 w-5 text-primary" />
                                <div className="text-2xl font-bold md:text-3xl">
                                    4.8
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Avg Rating
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-1 flex items-center justify-center">
                                <Award className="mr-2 h-5 w-5 text-primary" />
                                <div className="text-2xl font-bold md:text-3xl">
                                    99%
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Satisfaction
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="border-b py-12 md:py-16">
                <div className="container">
                    <div className="mb-8 text-center">
                        <h2 className="text-2xl font-bold md:text-3xl">
                            Browse by Category
                        </h2>
                        <p className="mt-2 text-muted-foreground">
                            Explore thousands of products across popular
                            categories
                        </p>
                    </div>

                    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {mockCategories.map((category) => (
                            <CategoryCard
                                key={category.id}
                                category={category}
                                icon={categoryIcons[category.slug]}
                                variant="default"
                                className="w-full"
                            />
                        ))}
                    </div>

                    <div className="mt-8 text-center">
                        <Button variant="outline" size="lg" className="gap-2" asChild>
                            <Link href="/categories">
                                View All Categories
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Best Sellers Section */}
            {mockProducts.length > 0 && (
                <section className="border-b py-12 md:py-16">
                    <div className="container">
                        <div className="mb-8 text-center">
                            <div className="mb-2 flex items-center justify-center gap-2">
                                <Award className="h-5 w-5 text-primary" />
                                <h2 className="text-2xl font-bold md:text-3xl">
                                    Best Sellers
                                </h2>
                            </div>
                            <p className="text-muted-foreground">
                                Most purchased products this month
                            </p>
                        </div>

                        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {mockProducts.slice(0, 4).map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    className="w-full"
                                />
                            ))}
                        </div>

                        <div className="mt-8 text-center">
                            <Button
                                variant="outline"
                                size="lg"
                                className="gap-2"
                                asChild
                            >
                                <Link href="/best-sellers">
                                    View All Best Sellers
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>
            )}

            {/* Promotional Banner 1 */}
            <section className="border-b bg-linear-to-r from-primary/10 via-accent/10 to-primary/10 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-4 flex items-center justify-center gap-2">
                            <Zap className="h-6 w-6 text-primary" />
                            <h2 className="text-3xl font-bold md:text-4xl">
                                Flash Sale
                            </h2>
                        </div>
                        <p className="mb-6 text-lg text-muted-foreground">
                            Up to 50% off on selected items. Limited time offer!
                        </p>
                        <Button size="lg" className="gap-2" asChild>
                            <Link href="/products?filter=sale">
                                Shop Flash Sale
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Featured Products Section */}
            {mockProducts.length > 0 && (
                <section className="border-b py-12 md:py-16">
                    <div className="container">
                        <div className="mb-8 text-center">
                            <h2 className="text-2xl font-bold md:text-3xl">
                                Featured Products
                            </h2>
                            <p className="mt-2 text-muted-foreground">
                                Hand-picked by our team of experts
                            </p>
                        </div>

                        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {mockProducts.slice(0, 8).map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    variant="featured"
                                    className="w-full"
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* New Arrivals Section */}
            {mockProducts.length > 0 && (
                <section className="border-b bg-muted/30 py-12 md:py-16">
                    <div className="container">
                        <div className="mb-8 text-center">
                            <div className="mb-2 flex items-center justify-center gap-2">
                                <Sparkles className="h-5 w-5 text-primary" />
                                <h2 className="text-2xl font-bold md:text-3xl">
                                    New Arrivals
                                </h2>
                            </div>
                            <p className="text-muted-foreground">
                                Check out the latest additions to our
                                marketplace
                            </p>
                        </div>

                        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {mockProducts.slice(0, 8).map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    className="w-full"
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Popular Products Section */}
            <section className="border-b py-12 md:py-16">
                <div className="container">
                    <div className="mb-8 text-center">
                        <div className="mb-2 flex items-center justify-center gap-2">
                            <TrendingUp className="h-5 w-5 text-primary" />
                            <h2 className="text-2xl font-bold md:text-3xl">
                                Trending This Week
                            </h2>
                        </div>
                        <p className="text-muted-foreground">
                            Most popular products based on sales
                        </p>
                    </div>

                    {mockProducts.length > 0 ? (
                        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {mockProducts.slice(0, 8).map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    className="w-full"
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-lg border border-dashed p-12 text-center">
                            <p className="text-muted-foreground">
                                No products available yet. Check back soon!
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Top Creators Section */}
            {mockProducts.length > 0 && (
                <section className="border-b bg-muted/30 py-12 md:py-16">
                    <div className="container">
                        <div className="mb-8 text-center">
                            <div className="mb-2 flex items-center justify-center gap-2">
                                <Users className="h-5 w-5 text-primary" />
                                <h2 className="text-2xl font-bold md:text-3xl">
                                    Top Creators
                                </h2>
                            </div>
                            <p className="text-muted-foreground">
                                Featured sellers and their best-selling products
                            </p>
                        </div>

                        <div className="mx-auto max-w-6xl space-y-8">
                            {mockProducts.slice(0, 3).map((product) => (
                                <div
                                    key={product.id}
                                    className="rounded-lg border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
                                >
                                    <div className="mb-4 flex items-center gap-4">
                                        {product.seller.avatarUrl && (
                                            <img
                                                src={product.seller.avatarUrl}
                                                alt={product.seller.name}
                                                className="h-16 w-16 rounded-full"
                                            />
                                        )}
                                        <div>
                                            <h3 className="text-lg font-semibold">
                                                {product.seller.name}
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                {product.totalSales.toLocaleString()}{' '}
                                                sales •{' '}
                                                {Number(
                                                    product.averageRating,
                                                ).toFixed(1)}{' '}
                                                rating
                                            </p>
                                        </div>
                                        <Button
                                            variant="outline"
                                            className="ml-auto"
                                            asChild
                                        >
                                            <Link href={`/sellers/${product.seller.id}`}>
                                                View Profile
                                            </Link>
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                        {mockProducts
                                            .slice(0, 4)
                                            .map((prod) => (
                                                <ProductCard
                                                    key={prod.id}
                                                    product={prod}
                                                    variant="compact"
                                                    className="w-full"
                                                />
                                            ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 text-center">
                            <Button
                                variant="outline"
                                size="lg"
                                className="gap-2"
                                asChild
                            >
                                <Link href="/sellers">
                                    View All Creators
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>
            )}

            {/* Weekly Deals Section */}
            {mockProducts.length > 0 && (
                <section className="border-b py-12 md:py-16">
                    <div className="container">
                        <div className="mb-8 text-center">
                            <div className="mb-2 flex items-center justify-center gap-2">
                                <Clock className="h-5 w-5 text-primary" />
                                <h2 className="text-2xl font-bold md:text-3xl">
                                    Weekly Deals
                                </h2>
                            </div>
                            <p className="text-muted-foreground">
                                Limited time offers ending soon
                            </p>
                        </div>

                        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {mockProducts.slice(0, 4).map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    className="w-full"
                                />
                            ))}
                        </div>

                        <div className="mt-8 text-center">
                            <Button
                                variant="outline"
                                size="lg"
                                className="gap-2"
                                asChild
                            >
                                <Link href="/products?filter=deals">
                                    View All Deals
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>
            )}

            {/* CTA Section */}
            <section className="border-b bg-linear-to-br from-primary/20 via-accent/10 to-primary/20 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
                        <div className="flex flex-col justify-center">
                            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                                Ready to start selling?
                            </h2>
                            <p className="mb-6 text-lg text-muted-foreground">
                                Join thousands of developers earning money by
                                selling their code. Get started today and reach
                                a global audience.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <Button size="lg" className="gap-2" asChild>
                                    <Link href="/become-seller">
                                        Become a Seller
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="gap-2"
                                    asChild
                                >
                                    <Link href="/docs/become-seller">
                                        Learn More
                                    </Link>
                                </Button>
                            </div>
                        </div>
                        <div className="flex items-center justify-center">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="rounded-lg bg-card p-6 shadow-lg">
                                    <div className="mb-2 text-3xl font-bold text-primary">
                                        85%
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Author Revenue
                                    </p>
                                </div>
                                <div className="rounded-lg bg-card p-6 shadow-lg">
                                    <div className="mb-2 text-3xl font-bold text-primary">
                                        24/7
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Support
                                    </p>
                                </div>
                                <div className="rounded-lg bg-card p-6 shadow-lg">
                                    <div className="mb-2 text-3xl font-bold text-primary">
                                        Free
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        To Get Started
                                    </p>
                                </div>
                                <div className="rounded-lg bg-card p-6 shadow-lg">
                                    <div className="mb-2 text-3xl font-bold text-primary">
                                        2M+
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Customers
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Promotional Banner 2 */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-4xl rounded-2xl bg-linear-to-r from-primary to-primary/80 p-8 text-center text-primary-foreground md:p-12">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Get exclusive deals & updates
                        </h2>
                        <p className="mb-6 text-lg opacity-90">
                            Subscribe to our newsletter and get 20% off your
                            first purchase
                        </p>
                        <div className="mx-auto flex max-w-md gap-2">
                            <input
                                type="email"
                                name="newsletter-email"
                                id="newsletter-email"
                                autoComplete="email"
                                placeholder="Enter your email"
                                className="flex-1 rounded-lg border bg-background px-4 py-2 text-foreground"
                            />
                            <Button
                                size="lg"
                                variant="secondary"
                                className="gap-2"
                            >
                                Subscribe
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
