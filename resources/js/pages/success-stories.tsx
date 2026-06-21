import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { type SuccessStory, type SuccessStoryStats } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    DollarSign,
    Globe,
    MapPin,
    Package,
    Quote,
    Star,
    TrendingUp,
    Trophy,
    Users,
} from 'lucide-react';

interface SuccessStoriesProps {
    stories: SuccessStory[];
    stats: SuccessStoryStats;
}

export default function SuccessStoriesPage({
    stories,
    stats,
}: SuccessStoriesProps) {
    const featuredStory = stories.find((s) => s.featured);
    const otherStories = stories.filter((s) => !s.featured);

    return (
        <>
            <Head>
                <title>Success Stories - Dev Market</title>
                <meta
                    name="description"
                    content="Inspiring stories from successful Dev Market sellers. See how creators turned their skills into thriving businesses."
                />
                <meta
                    name="keywords"
                    content="success stories, seller stories, earnings, testimonials, creator success"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-16 md:py-24">
                <div className="relative z-10 container">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <Trophy className="h-4 w-4" />
                            <span>Seller Success Stories</span>
                        </div>
                        <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                            From Passion to
                            <span className="block text-primary">
                                Prosperity
                            </span>
                        </h1>
                        <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg">
                            Meet the creators who turned their skills into
                            thriving businesses. Their stories prove that with
                            dedication and the right platform, success is
                            within reach.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Button size="lg" className="gap-2" asChild>
                                <Link href="/vendor/apply">
                                    Start Your Journey
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link href="/products">
                                    Browse Products
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Background decoration */}
                <div className="absolute inset-0 -z-10 opacity-20">
                    <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
                    <div className="absolute top-1/3 right-1/4 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
                    <div className="absolute bottom-1/4 left-1/3 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
                </div>
            </section>

            {/* Stats Section */}
            <section className="border-b bg-muted/30 py-12">
                <div className="container">
                    <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                        <div className="text-center">
                            <div className="mb-2 flex items-center justify-center">
                                <DollarSign className="h-8 w-8 text-primary" />
                            </div>
                            <div className="text-3xl font-bold text-primary md:text-4xl">
                                {stats.totalEarnings}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Total Seller Earnings
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 flex items-center justify-center">
                                <Star className="h-8 w-8 text-primary" />
                            </div>
                            <div className="text-3xl font-bold text-primary md:text-4xl">
                                {stats.successStories}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Success Stories
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 flex items-center justify-center">
                                <TrendingUp className="h-8 w-8 text-primary" />
                            </div>
                            <div className="text-3xl font-bold text-primary md:text-4xl">
                                {stats.topEarners}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Six-Figure Earners
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 flex items-center justify-center">
                                <Globe className="h-8 w-8 text-primary" />
                            </div>
                            <div className="text-3xl font-bold text-primary md:text-4xl">
                                {stats.countries}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Countries Represented
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Story */}
            {featuredStory && (
                <section className="border-b py-16 md:py-24">
                    <div className="container">
                        <div className="mb-8 flex items-center gap-2">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
                            <Badge
                                variant="default"
                                className="gap-1"
                            >
                                <Star className="h-3 w-3" />
                                Featured Story
                            </Badge>
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
                        </div>

                        <Card className="overflow-hidden border-2 border-primary/20">
                            <div className="grid lg:grid-cols-2">
                                <div className="relative">
                                    <div className="aspect-square lg:aspect-auto lg:h-full">
                                        <img
                                            src={featuredStory.avatar}
                                            alt={featuredStory.name}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:bg-gradient-to-r" />
                                    <div className="absolute bottom-4 left-4 text-white lg:hidden">
                                        <p className="text-sm opacity-80">
                                            {featuredStory.location}
                                        </p>
                                    </div>
                                </div>
                                <CardContent className="flex flex-col justify-center p-8 lg:p-12">
                                    <div className="mb-4 hidden items-center gap-2 text-muted-foreground lg:flex">
                                        <MapPin className="h-4 w-4" />
                                        {featuredStory.location}
                                    </div>
                                    <h2 className="mb-2 text-3xl font-bold md:text-4xl">
                                        {featuredStory.title || featuredStory.name}
                                    </h2>
                                    <p className="mb-4 text-lg text-primary">
                                        {featuredStory.role}
                                    </p>
                                    <div className="mb-6 flex flex-wrap gap-4">
                                        <div className="flex items-center gap-2">
                                            <DollarSign className="h-5 w-5 text-emerald-600" />
                                            <span className="font-semibold">
                                                {featuredStory.earnings}
                                            </span>
                                            <span className="text-sm text-muted-foreground">
                                                earned
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Package className="h-5 w-5 text-blue-600" />
                                            <span className="font-semibold">
                                                {featuredStory.products}
                                            </span>
                                            <span className="text-sm text-muted-foreground">
                                                products
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="h-5 w-5 text-purple-600" />
                                            <span className="font-semibold">
                                                {featuredStory.totalSales.toLocaleString()}
                                            </span>
                                            <span className="text-sm text-muted-foreground">
                                                sales
                                            </span>
                                        </div>
                                    </div>
                                    <blockquote className="mb-6 border-l-4 border-primary pl-4">
                                        <p className="text-lg italic text-muted-foreground">
                                            "{featuredStory.quote}"
                                        </p>
                                    </blockquote>
                                    <div
                                        className="mb-8 prose prose-sm max-w-none dark:prose-invert leading-relaxed text-muted-foreground"
                                        dangerouslySetInnerHTML={{ __html: featuredStory.story }}
                                    />
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <TrendingUp className="h-4 w-4" />
                                        Time to success:{' '}
                                        <span className="font-semibold text-foreground">
                                            {featuredStory.timeToSuccess}
                                        </span>
                                    </div>
                                </CardContent>
                            </div>
                        </Card>
                    </div>
                </section>
            )}

            {/* Other Stories Grid */}
            <section className="border-b bg-muted/20 py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            More Success Stories
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            Inspiring journeys from creators around the world
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {otherStories.map((story) => (
                            <Card
                                key={story.id}
                                className="group flex flex-col overflow-hidden border-2 transition-all hover:border-primary/50 hover:shadow-lg"
                            >
                                <CardHeader className="pb-4">
                                    <div className="mb-4 flex items-center gap-4">
                                        <img
                                            src={story.avatar}
                                            alt={story.name}
                                            className="h-16 w-16 rounded-full object-cover"
                                        />
                                        <div>
                                            <CardTitle className="text-lg">
                                                {story.title || story.name}
                                            </CardTitle>
                                            <CardDescription className="flex items-center gap-1">
                                                <MapPin className="h-3 w-3" />
                                                {story.location}
                                            </CardDescription>
                                        </div>
                                    </div>
                                    <div className="text-sm text-primary">
                                        {story.role}
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-1">
                                    <div className="mb-4 flex flex-wrap gap-3 text-sm">
                                        <Badge variant="secondary">
                                            {story.earnings} earned
                                        </Badge>
                                        {story.timeToSuccess && (
                                            <Badge variant="outline">
                                                {story.timeToSuccess}
                                            </Badge>
                                        )}
                                    </div>
                                    <blockquote className="mb-4">
                                        <Quote className="mb-2 h-5 w-5 text-primary/40" />
                                        <p className="text-sm italic text-muted-foreground">
                                            "{story.quote}"
                                        </p>
                                    </blockquote>
                                    <div
                                        className="line-clamp-3 text-sm text-muted-foreground [&>p]:mb-0 [&_p:first-child]:inline"
                                        dangerouslySetInnerHTML={{ __html: story.story }}
                                    />
                                </CardContent>
                                <CardContent className="pt-0">
                                    <div className="flex items-center justify-between border-t pt-4 text-sm">
                                        <div className="flex items-center gap-4">
                                            <span className="flex items-center gap-1">
                                                <Package className="h-4 w-4 text-muted-foreground" />
                                                {story.products}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Users className="h-4 w-4 text-muted-foreground" />
                                                {story.totalSales.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Sell Section */}
            <section className="border-b py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Why Sellers Choose Dev Market
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            The platform features that help creators succeed
                        </p>
                    </div>

                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {[
                            {
                                title: 'Global Reach',
                                description:
                                    'Access customers in 180+ countries with localized pricing and multi-currency support.',
                                icon: Globe,
                            },
                            {
                                title: 'Fair Commission',
                                description:
                                    'Keep up to 85% of every sale with our industry-leading revenue share model.',
                                icon: DollarSign,
                            },
                            {
                                title: 'Secure Platform',
                                description:
                                    'Protected downloads, fraud prevention, and secure payment processing.',
                                icon: TrendingUp,
                            },
                            {
                                title: 'Community Support',
                                description:
                                    'Connect with fellow sellers, get feedback, and learn from success stories.',
                                icon: Users,
                            },
                            {
                                title: 'Marketing Tools',
                                description:
                                    'Built-in promotional features, analytics, and SEO optimization tools.',
                                icon: Star,
                            },
                            {
                                title: 'Instant Delivery',
                                description:
                                    'Automated delivery system ensures customers get their purchases immediately.',
                                icon: Package,
                            },
                        ].map((feature) => (
                            <Card
                                key={feature.title}
                                className="group border-2 transition-all hover:border-primary/50"
                            >
                                <CardHeader>
                                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-transform group-hover:scale-110">
                                        <feature.icon className="h-6 w-6 text-primary" />
                                    </div>
                                    <CardTitle className="text-lg">
                                        {feature.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">
                                        {feature.description}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-t bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 py-16 md:py-24">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Ready to Write Your Success Story?
                        </h2>
                        <p className="mb-8 text-lg text-muted-foreground">
                            Join thousands of creators who have turned their
                            skills into thriving businesses on Dev Market.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Button size="lg" className="gap-2" asChild>
                                <Link href="/vendor/apply">
                                    Become a Seller
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link href="/blog">
                                    Read Seller Tips
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
