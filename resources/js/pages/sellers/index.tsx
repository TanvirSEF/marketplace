import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useInitials } from '@/hooks/use-initials';
import { Head, Link } from '@inertiajs/react';
import { Calendar, Package, Star, Users } from 'lucide-react';

interface Seller {
    id: number;
    display_name: string;
    company_name: string | null;
    bio: string | null;
    avatar_url: string | null;
    name: string;
    created_at: string;
    products_count: number;
    total_sales: number;
    average_rating: number;
}

interface SellersIndexProps {
    sellers: {
        data: Seller[];
        current_page: number;
        last_page: number;
        total: number;
        per_page: number;
    };
}

export default function SellersIndex({ sellers }: SellersIndexProps) {
    const getInitials = useInitials();

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <>
            <Head>
                <title>Top Creators - Dev Market</title>
                <meta
                    name="description"
                    content="Discover talented creators and sellers on Dev Market. Browse their products and find the perfect solution for your needs."
                />
            </Head>

            <div className="flex min-h-screen flex-col">
                <MarketplaceHeader />

                <main className="flex-1">
                    {/* Page Header */}
                    <section className="border-b bg-muted/30 py-8 md:py-12">
                        <div className="container">
                            <div className="mx-auto max-w-4xl text-center">
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
                                    <Users className="h-5 w-5 text-primary" />
                                    <span className="text-sm font-medium text-primary">
                                        Featured Creators
                                    </span>
                                </div>
                                <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                                    Top Creators
                                </h1>
                                <p className="text-base text-muted-foreground md:text-lg">
                                    Discover talented creators and their amazing
                                    products. Support independent developers and
                                    find the perfect solution.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Stats Section */}
                    <section className="border-b bg-muted/20 py-6">
                        <div className="container">
                            <div className="flex items-center justify-center gap-8 text-sm">
                                <div className="flex items-center gap-2">
                                    <Users className="h-4 w-4 text-primary" />
                                    <span className="font-semibold">
                                        {sellers.total}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {sellers.total === 1
                                            ? 'Creator'
                                            : 'Creators'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Sellers Grid */}
                    <section className="py-8 md:py-12">
                        <div className="container">
                            {sellers.data.length > 0 ? (
                                <>
                                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                        {sellers.data.map((seller) => {
                                            const initials = getInitials(
                                                seller.display_name ||
                                                    seller.name,
                                            );

                                            return (
                                                <Link
                                                    key={seller.id}
                                                    href={`/sellers/${seller.id}`}
                                                    className="group"
                                                >
                                                    <Card className="h-full transition-all hover:border-primary/50 hover:shadow-md">
                                                        <CardContent className="p-6">
                                                            <div className="mb-4 flex items-start gap-4">
                                                                <Avatar className="h-14 w-14">
                                                                    <AvatarImage
                                                                        src={
                                                                            seller.avatar_url ||
                                                                            undefined
                                                                        }
                                                                        alt={
                                                                            seller.display_name ||
                                                                            seller.name
                                                                        }
                                                                    />
                                                                    <AvatarFallback>
                                                                        {
                                                                            initials
                                                                        }
                                                                    </AvatarFallback>
                                                                </Avatar>

                                                                <div className="min-w-0 flex-1">
                                                                    <h3 className="truncate font-semibold group-hover:text-primary">
                                                                        {seller.display_name ||
                                                                            seller.name}
                                                                    </h3>
                                                                    {seller.company_name && (
                                                                        <Badge
                                                                            variant="secondary"
                                                                            className="mt-1 text-xs"
                                                                        >
                                                                            {
                                                                                seller.company_name
                                                                            }
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {seller.bio && (
                                                                <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
                                                                    {
                                                                        seller.bio
                                                                    }
                                                                </p>
                                                            )}

                                                            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                                                                <div className="flex items-center gap-1">
                                                                    <Package className="h-3.5 w-3.5" />
                                                                    <span>
                                                                        {seller.products_count}{' '}
                                                                        {seller.products_count ===
                                                                        1
                                                                            ? 'product'
                                                                            : 'products'}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
                                                                    <span>
                                                                        {Number(
                                                                            seller.average_rating,
                                                                        ).toFixed(
                                                                            1,
                                                                        )}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <Calendar className="h-3.5 w-3.5" />
                                                                    <span>
                                                                        Since{' '}
                                                                        {formatDate(
                                                                            seller.created_at,
                                                                        )}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                </Link>
                                            );
                                        })}
                                    </div>

                                    {/* Pagination */}
                                    {sellers.last_page > 1 && (
                                        <div className="mt-8 flex items-center justify-center gap-4">
                                            {sellers.current_page > 1 && (
                                                <Button variant="outline" asChild>
                                                    <Link
                                                        href={`/sellers?page=${sellers.current_page - 1}`}
                                                    >
                                                        Previous
                                                    </Link>
                                                </Button>
                                            )}
                                            <span className="text-sm text-muted-foreground">
                                                Page {sellers.current_page} of{' '}
                                                {sellers.last_page}
                                            </span>
                                            {sellers.current_page <
                                                sellers.last_page && (
                                                <Button variant="outline" asChild>
                                                    <Link
                                                        href={`/sellers?page=${sellers.current_page + 1}`}
                                                    >
                                                        Next
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <Card className="border-dashed">
                                    <CardContent className="flex flex-col items-center justify-center py-16">
                                        <Users className="mb-4 h-16 w-16 text-muted-foreground" />
                                        <h3 className="mb-2 text-xl font-semibold">
                                            No creators yet
                                        </h3>
                                        <p className="mb-6 max-w-md text-center text-muted-foreground">
                                            There are no approved creators at the
                                            moment. Check back soon for amazing
                                            talent!
                                        </p>
                                        <Button asChild>
                                            <Link href="/">
                                                Browse Products Instead
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </section>

                    {/* CTA Section */}
                    <section className="border-t bg-muted/30 py-12 md:py-16">
                        <div className="container">
                            <div className="mx-auto max-w-4xl text-center">
                                <h2 className="mb-4 text-2xl font-bold md:text-3xl">
                                    Want to become a creator?
                                </h2>
                                <p className="mb-6 text-muted-foreground">
                                    Join our marketplace and start selling your
                                    digital products to a global audience.
                                </p>
                                <div className="flex flex-wrap justify-center gap-4">
                                    <Button asChild size="lg">
                                        <Link href="/become-seller">
                                            Become a Seller
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="lg"
                                    >
                                        <Link href="/docs/become-seller">
                                            Learn More
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <MarketplaceFooter />
            </div>
        </>
    );
}
