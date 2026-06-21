import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useCart } from '@/contexts/cart-context';
import { useFavorites } from '@/contexts/favorites-context';
import { cn } from '@/lib/utils';
import { ProductSummary } from '@/types/index.d';
import { Link } from '@inertiajs/react';
import { Download, Eye, Heart, ShoppingCart } from 'lucide-react';
import { PriceDisplay } from './price-display';
import { RatingStars } from './rating-stars';

export interface ProductCardData {
    id: number;
    slug: string;
    title: string;
    shortDescription: string;
    price: number;
    originalPrice?: number;
    currency: string;
    mainImageUrl: string;
    demoUrl?: string;
    averageRating: number;
    ratingCount: number;
    totalSales: number;
    seller: {
        id: number;
        name: string;
        avatarUrl?: string;
    };
    tags: string[];
    isFeatured?: boolean;
    isNew?: boolean;
}

interface ProductCardProps {
    product: ProductCardData;
    variant?: 'default' | 'compact' | 'featured';
    className?: string;
    onAddToCart?: (productId: number) => void; // Deprecated: kept for backward compatibility
    onToggleFavorite?: (productId: number) => void; // Optional override
    onLivePreview?: (productId: number) => void; // Optional override
    isFavorite?: boolean; // Optional override
}

export function ProductCard({
    product,
    variant = 'default',
    className,
    onToggleFavorite,
    onLivePreview,
    isFavorite: isFavoriteProp,
}: ProductCardProps) {
    const { addItem } = useCart();
    // Try to use favorites context, fall back to no-op if not available
    let favoritesContext: ReturnType<typeof useFavorites> | null = null;
    try {
        favoritesContext = useFavorites();
    } catch {
        // Context not available, use fallback behavior
    }

    const isCompact = variant === 'compact';
    const isFeaturedVariant = variant === 'featured';

    // Use prop override or context, fallback to false
    const isFavorite = isFavoriteProp !== undefined
        ? isFavoriteProp
        : favoritesContext?.isFavorite(product.id) ?? false;

    const isLoadingFavorite = favoritesContext?.isLoading.has(product.id) ?? false;

    // Handle favorite toggle - use prop callback or context
    const handleToggleFavorite = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (onToggleFavorite) {
            onToggleFavorite(product.id);
        } else if (favoritesContext) {
            favoritesContext.toggleFavorite(product.id);
        }
    };

    // Handle live preview - use prop callback or open demo URL
    const handleLivePreview = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (onLivePreview) {
            onLivePreview(product.id);
        } else if (product.demoUrl) {
            window.open(product.demoUrl, '_blank', 'noopener,noreferrer');
        }
    };

    // Convert ProductCardData to ProductSummary for cart
    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const productSummary: ProductSummary = {
            id: product.id,
            slug: product.slug,
            title: product.title,
            short_description: product.shortDescription,
            price: product.price,
            currency: product.currency,
            main_image_url: product.mainImageUrl,
            average_rating: product.averageRating,
            rating_count: product.ratingCount,
            total_sales: product.totalSales,
            seller: {
                id: product.seller.id,
                name: product.seller.name,
                avatar_url: product.seller.avatarUrl,
            },
            tags: product.tags,
            is_featured: product.isFeatured,
            is_new: product.isNew,
        };

        addItem(productSummary);
    };

    // Show favorite button if context is available or callback is provided
    const showFavoriteButton = !!favoritesContext || !!onToggleFavorite;

    // Show live preview button if demoUrl exists or callback is provided
    const showLivePreviewButton = !!product.demoUrl || !!onLivePreview;

    return (
        <Card
            className={cn(
                'group relative overflow-hidden transition-all hover:shadow-lg',
                'gap-0 py-0',
                isFeaturedVariant && 'border-primary/50',
                className,
            )}
        >
            {/* Image Section */}
            <Link
                href={`/products/${product.slug}`}
                className="relative block overflow-hidden"
            >
                <div
                    className={cn(
                        'relative overflow-hidden bg-muted',
                        isCompact ? 'aspect-video' : 'aspect-4/3',
                    )}
                >
                    <img
                        src={product.mainImageUrl}
                        alt={product.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                        {product.isFeatured && (
                            <Badge className="bg-primary text-primary-foreground">
                                Featured
                            </Badge>
                        )}
                        {product.isNew && (
                            <Badge variant="secondary" className="bg-accent">
                                New
                            </Badge>
                        )}
                    </div>

                    {/* Favorite Button */}
                    {showFavoriteButton && (
                        <Button
                            size="icon"
                            variant="ghost"
                            className="absolute top-2 right-2 h-8 w-8 bg-background/80 backdrop-blur-sm hover:bg-background"
                            onClick={handleToggleFavorite}
                            disabled={isLoadingFavorite}
                            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        >
                            <Heart
                                className={cn(
                                    'h-4 w-4 transition-all',
                                    isFavorite && 'fill-destructive text-destructive',
                                )}
                            />
                        </Button>
                    )}
                </div>
            </Link>

            {/* Content Section */}
            <CardContent className={cn('p-4', isCompact && 'p-3')}>
                {/* Tags */}
                {!isCompact && product.tags && product.tags.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-1">
                        {product.tags.slice(0, 3).map((tag) => (
                            <Badge
                                key={tag}
                                variant="outline"
                                className="text-xs"
                            >
                                {tag}
                            </Badge>
                        ))}
                    </div>
                )}

                {/* Title */}
                <Link href={`/products/${product.slug}`}>
                    <h3
                        className={cn(
                            'line-clamp-2 font-semibold text-foreground hover:text-primary',
                            isCompact ? 'text-sm' : 'text-base',
                            isFeaturedVariant && 'text-lg',
                        )}
                    >
                        {product.title}
                    </h3>
                </Link>

                {/* Description */}
                {!isCompact && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {product.shortDescription}
                    </p>
                )}

                {/* Seller Info */}
                <div className="mt-2 flex items-center gap-2">
                    {product.seller.avatarUrl && (
                        <img
                            src={product.seller.avatarUrl}
                            alt={product.seller.name}
                            className="h-5 w-5 rounded-full"
                        />
                    )}
                    <span className="text-xs text-muted-foreground">
                        by {product.seller.name}
                    </span>
                </div>

                {/* Rating and Sales */}
                <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <RatingStars
                            rating={product.averageRating ?? 0}
                            size="sm"
                        />
                        <span className="text-xs text-muted-foreground">
                            ({product.ratingCount ?? 0})
                        </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Download className="h-3 w-3" />
                        <span>
                            {(product.totalSales ?? 0).toLocaleString()}
                        </span>
                    </div>
                </div>
            </CardContent>

            {/* Footer Section */}
            <CardFooter
                className={cn(
                    'flex items-center justify-between border-t p-4',
                    isCompact && 'p-3',
                )}
            >
                <PriceDisplay
                    price={product.price}
                    originalPrice={product.originalPrice}
                    currency={product.currency}
                    size={isCompact ? 'sm' : 'md'}
                />

                <div className="flex items-center gap-2">
                    {showLivePreviewButton && (
                        <Button
                            size={isCompact ? 'sm' : 'default'}
                            variant="outline"
                            onClick={handleLivePreview}
                            className="gap-1"
                            aria-label="Live preview"
                        >
                            <Eye className="h-4 w-4" />
                            {!isCompact && 'Preview'}
                        </Button>
                    )}
                    <Button
                        size={isCompact ? 'sm' : 'icon'}
                        onClick={handleAddToCart}
                        aria-label="Add to cart"
                    >
                        <ShoppingCart className="h-4 w-4" />
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}
