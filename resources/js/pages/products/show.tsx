import { KeyFeatures } from '@/components/key-features';
import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { PriceDisplay } from '@/components/price-display';
import { ProductCard } from '@/components/product-card';
import { ProductGallery } from '@/components/product-gallery';
import { RatingStars } from '@/components/rating-stars';
import { ReviewList } from '@/components/review-list';
import { ReviewSubmitForm } from '@/components/review-submit-form';
import { RichTextRenderer } from '@/components/rich-text-renderer';
import { ShareDropdown } from '@/components/share-dropdown';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCart } from '@/contexts/cart-context';
import { useInitials } from '@/hooks/use-initials';
import { Product, ProductSummary, Review, ReviewStats } from '@/types';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import {
    Calendar,
    ExternalLink,
    Globe,
    Heart,
    Package,
    ShoppingCart,
    Tag,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface ProductShowProps {
    product: Product;
    relatedProducts: ProductSummary[];
    reviews: Review[];
    reviewStats: ReviewStats;
    auth?: {
        user: {
            id: number;
            name: string;
            email: string;
        } | null;
    };
    userHasPurchased?: boolean;
    userHasReviewed?: boolean;
}

export default function ProductShow({
    product,
    relatedProducts,
    reviews,
    reviewStats,
    auth,
    userHasPurchased = false,
    userHasReviewed = false,
    isFavorited: initialIsFavorited = false,
}: ProductShowProps & { isFavorited?: boolean }) {
    const getInitials = useInitials();
    const { addItem } = useCart();
    const sellerInitials = getInitials(product.seller.name);

    // Favorite state
    const [isFavorited, setIsFavorited] = useState(initialIsFavorited);
    const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);

    // Handle add to cart
    const handleAddToCart = () => {
        const productSummary: ProductSummary = {
            id: product.id,
            slug: product.slug,
            title: product.title,
            short_description: product.short_description,
            price: product.price,
            currency: product.currency,
            main_image_url: product.main_image_url,
            average_rating: product.average_rating,
            rating_count: product.rating_count,
            total_sales: product.total_sales,
            seller: product.seller,
        };
        addItem(productSummary);
        toast.success('Added to cart', {
            description: `${product.title} has been added to your cart.`,
        });
    };

    // Handle toggle favorite
    const handleToggleFavorite = async () => {
        if (!auth?.user) {
            toast.error('Authentication required', {
                description: 'Please log in to add items to your favorites.',
            });
            return;
        }

        setIsTogglingFavorite(true);
        try {
            const response = await axios.post(`/api/products/${product.id}/favorite`, {
                is_favorited: !isFavorited,
            });

            setIsFavorited(response.data.is_favorited);
            toast.success(response.data.is_favorited ? 'Added to favorites' : 'Removed from favorites', {
                description: response.data.is_favorited
                    ? `${product.title} has been added to your favorites.`
                    : `${product.title} has been removed from your favorites.`,
            });
        } catch (error) {
            console.error('Failed to toggle favorite:', error);
            toast.error('Action failed', {
                description: 'Could not update favorite status. Please try again.',
            });
        } finally {
            setIsTogglingFavorite(false);
        }
    };

    // Use key_features from product data, fallback to default
    const keyFeatures =
        product.key_features && product.key_features.length > 0
            ? product.key_features
            : [
                  {
                      icon: 'download',
                      title: 'Instant download after purchase',
                      description: '',
                  },
                  {
                      icon: 'refresh',
                      title: 'Free lifetime updates',
                      description: '',
                  },
                  {
                      icon: 'shield',
                      title: '6 months support included',
                      description: '',
                  },
                  {
                      icon: 'clock',
                      title: `Version ${product.version}`,
                      description: '',
                  },
              ];

    // Use rich_description from product data, fallback to long_description
    const descriptionContent =
        product.rich_description || product.long_description;

    return (
        <>
            <Head title={`${product.title} - DevMarket`} />

            <div className="flex min-h-screen flex-col">
                <MarketplaceHeader />

                <main className="flex-1">
                    {/* Product Detail Section */}
                    <section className="border-b bg-muted/30">
                        <div className="container py-8">
                            <div className="grid gap-8 lg:grid-cols-3">
                                {/* Main Content - Left Side (2 columns) */}
                                <div className="space-y-6 lg:col-span-2">
                                    {/* Product Image Gallery */}
                                    <ProductGallery
                                        mainImage={product.main_image_url}
                                        galleryImages={
                                            product.gallery_image_urls
                                        }
                                        productTitle={product.title}
                                        livePreviewUrl={product.demo_url}
                                    />

                                    {/* Title & Category */}
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="secondary">
                                                {product.category.name}
                                            </Badge>
                                            {product.status === 'published' && (
                                                <Badge variant="default">
                                                    Published
                                                </Badge>
                                            )}
                                        </div>
                                        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">
                                            {product.title}
                                        </h1>
                                        <p className="text-base text-muted-foreground">
                                            {product.short_description}
                                        </p>
                                    </div>

                                    {/* Rating & Sales */}
                                    <div className="flex flex-wrap items-center gap-4">
                                        <div className="flex items-center gap-2">
                                            <RatingStars
                                                rating={product.average_rating}
                                                size="sm"
                                            />
                                            <span className="text-sm text-muted-foreground">
                                                {product.rating_count} reviews
                                            </span>
                                        </div>
                                        <Separator
                                            orientation="vertical"
                                            className="h-4"
                                        />
                                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                            <Users className="h-4 w-4" />
                                            {product.total_sales} sales
                                        </div>
                                    </div>

                                    {/* Tabs - Placed directly below product info */}
                                    <Tabs
                                        defaultValue="description"
                                        className="space-y-6"
                                    >
                                        <TabsList className="inline-flex h-auto w-auto items-center gap-6 rounded-none border-b bg-transparent p-0 text-muted-foreground">
                                            <TabsTrigger
                                                value="description"
                                                className="rounded-none border-b-2 border-transparent bg-transparent px-0 pt-0 pb-3 font-medium shadow-none data-[state=active]:border-primary data-[state=active]:text-foreground"
                                            >
                                                Description
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="reviews"
                                                className="rounded-none border-b-2 border-transparent bg-transparent px-0 pt-0 pb-3 font-medium shadow-none data-[state=active]:border-primary data-[state=active]:text-foreground"
                                            >
                                                Reviews (
                                                {reviewStats.rating_count})
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="support"
                                                className="rounded-none border-b-2 border-transparent bg-transparent px-0 pt-0 pb-3 font-medium shadow-none data-[state=active]:border-primary data-[state=active]:text-foreground"
                                            >
                                                Support
                                            </TabsTrigger>
                                        </TabsList>

                                        {/* Description Tab */}
                                        <TabsContent
                                            value="description"
                                            className="mt-0 space-y-6"
                                        >
                                            {/* Rich Text Description */}
                                            <RichTextRenderer
                                                content={descriptionContent}
                                                type="auto"
                                            />

                                            {/* Tech Stack */}
                                            {product.tech_stack &&
                                                product.tech_stack.length >
                                                    0 && (
                                                    <div className="space-y-3">
                                                        <h3 className="text-lg font-semibold">
                                                            Tech Stack
                                                        </h3>
                                                        <div className="flex flex-wrap gap-2">
                                                            {product.tech_stack.map(
                                                                (tech) => (
                                                                    <Badge
                                                                        key={
                                                                            tech
                                                                        }
                                                                        variant="secondary"
                                                                    >
                                                                        {tech}
                                                                    </Badge>
                                                                ),
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                        </TabsContent>

                                        {/* Reviews Tab */}
                                        <TabsContent
                                            value="reviews"
                                            className="mt-0 space-y-8"
                                        >
                                            {/* Review Submission Form */}
                                            {auth?.user && (
                                                <ReviewSubmitForm
                                                    productId={product.id}
                                                    userHasPurchased={
                                                        userHasPurchased
                                                    }
                                                    userHasReviewed={
                                                        userHasReviewed
                                                    }
                                                />
                                            )}

                                            {/* Reviews List */}
                                            <ReviewList
                                                reviews={reviews}
                                                stats={reviewStats}
                                            />
                                        </TabsContent>

                                        {/* Support Tab */}
                                        <TabsContent
                                            value="support"
                                            className="mt-0 space-y-6"
                                        >
                                            <Card>
                                                <CardContent className="p-6">
                                                    <h3 className="mb-4 text-lg font-semibold">
                                                        Support Information
                                                    </h3>
                                                    <div className="space-y-4 text-sm">
                                                        <p>
                                                            This product
                                                            includes 6 months of
                                                            support from the
                                                            author. Support
                                                            covers:
                                                        </p>
                                                        <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                                                            <li>
                                                                Bug fixes and
                                                                issues
                                                            </li>
                                                            <li>
                                                                Help with
                                                                product
                                                                installation
                                                            </li>
                                                            <li>
                                                                Answering
                                                                technical
                                                                questions
                                                            </li>
                                                        </ul>
                                                        <p className="text-muted-foreground">
                                                            For support
                                                            requests, please
                                                            contact the author
                                                            directly through
                                                            their profile.
                                                        </p>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </TabsContent>
                                    </Tabs>
                                </div>

                                {/* Sidebar - Right Side (1 column, sticky) */}
                                <div className="lg:col-span-1">
                                    <div className="sticky top-8 space-y-4">
                                        {/* Pricing Card */}
                                        <Card>
                                            <CardContent className="space-y-4 p-6">
                                                {/* Price */}
                                                <div className="space-y-1">
                                                    <PriceDisplay
                                                        price={product.price}
                                                        currency={
                                                            product.currency
                                                        }
                                                        size="lg"
                                                    />
                                                    <p className="text-sm text-muted-foreground">
                                                        Regular License
                                                    </p>
                                                </div>

                                                {/* CTA Buttons */}
                                                <div className="flex flex-col gap-2">
                                                    <Button
                                                        size="lg"
                                                        className="w-full"
                                                        onClick={
                                                            handleAddToCart
                                                        }
                                                    >
                                                        <ShoppingCart className="mr-2 h-5 w-5" />
                                                        Add to Cart
                                                    </Button>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="lg"
                                                            variant={isFavorited ? 'default' : 'outline'}
                                                            className="flex-1"
                                                            onClick={handleToggleFavorite}
                                                            disabled={isTogglingFavorite}
                                                            title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                                                        >
                                                            {isTogglingFavorite ? (
                                                                <Spinner className="h-5 w-5" />
                                                            ) : (
                                                                <Heart
                                                                    className={`h-5 w-5 ${isFavorited ? 'fill-current' : ''}`}
                                                                />
                                                            )}
                                                        </Button>
                                                        <ShareDropdown
                                                            url={window.location.href}
                                                            title={product.title}
                                                            triggerClassName="flex-1"
                                                        />
                                                    </div>
                                                </div>

                                                <Separator />

                                                {/* Features List - Compact */}
                                                <KeyFeatures
                                                    features={keyFeatures}
                                                    variant="list"
                                                />
                                            </CardContent>
                                        </Card>

                                        {/* Seller Info Card */}
                                        <Card>
                                            <CardContent className="space-y-4 p-6">
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-12 w-12">
                                                        <AvatarImage
                                                            src={
                                                                product.seller
                                                                    .avatar_url
                                                            }
                                                            alt={
                                                                product.seller
                                                                    .name
                                                            }
                                                        />
                                                        <AvatarFallback>
                                                            {sellerInitials}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex-1">
                                                        <h3 className="text-sm font-medium">
                                                            {
                                                                product.seller
                                                                    .name
                                                            }
                                                        </h3>
                                                        <p className="text-xs text-muted-foreground">
                                                            Product Author
                                                        </p>
                                                    </div>
                                                </div>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="w-full"
                                                    asChild
                                                >
                                                    <Link href={`/sellers/${product.seller.id}`}>
                                                        View Profile
                                                        <ExternalLink className="ml-2 h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </CardContent>
                                        </Card>

                                        {/* Last Update Card */}
                                        <Card>
                                            <CardContent className="p-6">
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                                    <span className="text-muted-foreground">
                                                        Last Update:
                                                    </span>
                                                    <span className="font-medium">
                                                        {new Date(
                                                            product.updated_at,
                                                        ).toLocaleDateString(
                                                            'en-US',
                                                            {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric',
                                                            },
                                                        )}
                                                    </span>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        {/* Item Details Card */}
                                        <Card>
                                            <CardContent className="space-y-4 p-6">
                                                <h3 className="text-sm font-semibold">
                                                    Item Details
                                                </h3>
                                                <div className="space-y-3 text-sm">
                                                    <div className="flex items-start gap-2">
                                                        <Package className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                                        <div className="flex-1">
                                                            <p className="text-muted-foreground">
                                                                Version
                                                            </p>
                                                            <p className="font-medium">
                                                                {
                                                                    product.version
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {product.tech_stack &&
                                                        product.tech_stack
                                                            .length > 0 && (
                                                            <div className="flex items-start gap-2">
                                                                <Globe className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                                                <div className="flex-1">
                                                                    <p className="text-muted-foreground">
                                                                        Compatible
                                                                        Browsers
                                                                    </p>
                                                                    <div className="mt-1 flex flex-wrap gap-1">
                                                                        {[
                                                                            'Chrome',
                                                                            'Firefox',
                                                                            'Safari',
                                                                            'Edge',
                                                                        ].map(
                                                                            (
                                                                                browser,
                                                                            ) => (
                                                                                <Badge
                                                                                    key={
                                                                                        browser
                                                                                    }
                                                                                    variant="secondary"
                                                                                    className="text-xs"
                                                                                >
                                                                                    {
                                                                                        browser
                                                                                    }
                                                                                </Badge>
                                                                            ),
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    {product.tech_stack &&
                                                        product.tech_stack
                                                            .length > 0 && (
                                                            <div className="flex items-start gap-2">
                                                                <Tag className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                                                <div className="flex-1">
                                                                    <p className="text-muted-foreground">
                                                                        Tags
                                                                    </p>
                                                                    <div className="mt-1 flex flex-wrap gap-1">
                                                                        {product.tech_stack
                                                                            .slice(
                                                                                0,
                                                                                4,
                                                                            )
                                                                            .map(
                                                                                (
                                                                                    tech,
                                                                                ) => (
                                                                                    <Badge
                                                                                        key={
                                                                                            tech
                                                                                        }
                                                                                        variant="outline"
                                                                                        className="text-xs"
                                                                                    >
                                                                                        {
                                                                                            tech
                                                                                        }
                                                                                    </Badge>
                                                                                ),
                                                                            )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Related Products */}
                    {relatedProducts.length > 0 && (
                        <section className="border-t bg-muted/30 py-12">
                            <div className="container space-y-6">
                                <h2 className="text-2xl font-bold">
                                    Related Products
                                </h2>
                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                    {relatedProducts.map((relatedProduct) => (
                                        <ProductCard
                                            key={relatedProduct.id}
                                            product={{
                                                id: relatedProduct.id,
                                                slug: relatedProduct.slug,
                                                title: relatedProduct.title,
                                                shortDescription:
                                                    relatedProduct.short_description,
                                                price: relatedProduct.price,
                                                currency:
                                                    relatedProduct.currency,
                                                mainImageUrl:
                                                    relatedProduct.main_image_url,
                                                averageRating:
                                                    relatedProduct.average_rating,
                                                ratingCount:
                                                    relatedProduct.rating_count,
                                                totalSales:
                                                    relatedProduct.total_sales,
                                                seller: {
                                                    id: relatedProduct.seller
                                                        .id,
                                                    name: relatedProduct.seller
                                                        .name,
                                                    avatarUrl:
                                                        relatedProduct.seller
                                                            .avatar_url,
                                                },
                                                tags: relatedProduct.tags || [],
                                                isFeatured:
                                                    relatedProduct.is_featured,
                                                isNew: relatedProduct.is_new,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </section>
                    )}
                </main>

                <MarketplaceFooter />
            </div>
        </>
    );
}
