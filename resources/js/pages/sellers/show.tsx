import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { ProductCard } from '@/components/product-card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useInitials } from '@/hooks/use-initials';
import { Head } from '@inertiajs/react';
import { Calendar, ExternalLink, Globe, Package } from 'lucide-react';

interface SellerProduct {
    id: number;
    slug: string;
    title: string;
    short_description: string;
    price: number;
    currency: string;
    main_image_url: string;
    average_rating: number;
    rating_count: number;
    total_sales: number;
}

interface Seller {
    id: number;
    display_name: string;
    company_name: string | null;
    bio: string | null;
    website: string | null;
    avatar_url: string | null;
    name: string;
    created_at: string;
}

interface SellerShowProps {
    seller: Seller;
    products: SellerProduct[];
}

export default function SellerShow({ seller, products }: SellerShowProps) {
    const getInitials = useInitials();
    const sellerInitials = getInitials(seller.display_name || seller.name);
    const memberSince = new Date(seller.created_at).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    return (
        <>
            <Head title={`${seller.display_name || seller.name} - Seller Profile`}>
                <meta
                    name="description"
                    content={`Browse products by ${seller.display_name || seller.name} on Dev Market.`}
                />
            </Head>

            <div className="flex min-h-screen flex-col">
                <MarketplaceHeader />

                <main className="flex-1">
                    {/* Seller Profile Header */}
                    <section className="border-b bg-muted/30">
                        <div className="container py-8">
                            <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
                                {/* Avatar */}
                                <Avatar className="h-24 w-24">
                                    <AvatarImage
                                        src={seller.avatar_url || undefined}
                                        alt={seller.display_name || seller.name}
                                    />
                                    <AvatarFallback className="text-2xl">
                                        {sellerInitials}
                                    </AvatarFallback>
                                </Avatar>

                                {/* Seller Info */}
                                <div className="flex-1">
                                    <div className="mb-2 flex flex-wrap items-center gap-2">
                                        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">
                                            {seller.display_name || seller.name}
                                        </h1>
                                        {seller.company_name && (
                                            <Badge variant="secondary">
                                                {seller.company_name}
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="mb-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            <span>Member since {memberSince}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Package className="h-4 w-4" />
                                            <span>{products.length} products</span>
                                        </div>
                                    </div>

                                    {seller.bio && (
                                        <p className="max-w-2xl text-muted-foreground">
                                            {seller.bio}
                                        </p>
                                    )}
                                </div>

                                {/* Actions */}
                                {seller.website && (
                                    <Button variant="outline" asChild>
                                        <a
                                            href={seller.website}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Globe className="mr-2 h-4 w-4" />
                                            Visit Website
                                            <ExternalLink className="ml-2 h-3 w-3" />
                                        </a>
                                    </Button>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Products Section */}
                    <section className="py-8">
                        <div className="container">
                            <h2 className="mb-6 text-xl font-semibold">Products by {seller.display_name || seller.name}</h2>

                            {products.length > 0 ? (
                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {products.map((product) => (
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
                                                averageRating: product.average_rating,
                                                ratingCount: product.rating_count,
                                                totalSales: product.total_sales,
                                                seller: {
                                                    id: seller.id,
                                                    name: seller.name,
                                                    avatarUrl: seller.avatar_url ?? undefined,
                                                },
                                                tags: [],
                                            }}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <Card className="border-dashed">
                                    <CardContent className="flex flex-col items-center justify-center py-12">
                                        <Package className="mb-4 h-12 w-12 text-muted-foreground" />
                                        <p className="text-lg font-semibold">No products yet</p>
                                        <p className="text-sm text-muted-foreground">
                                            This seller hasn't published any products yet.
                                        </p>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </section>
                </main>

                <MarketplaceFooter />
            </div>
        </>
    );
}
