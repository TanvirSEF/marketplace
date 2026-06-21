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
import { type BlogCategory, type BlogPost } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Calendar, Clock, User } from 'lucide-react';

interface BlogIndexProps {
    posts: BlogPost[];
    featuredPost: BlogPost | null;
    categories: BlogCategory[];
}

export default function BlogIndex({
    posts,
    featuredPost,
    categories,
}: BlogIndexProps) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <>
            <Head>
                <title>Blog - Dev Market</title>
                <meta
                    name="description"
                    content="Insights, tips, and stories from the Dev Market community. Learn from top sellers, discover development trends, and grow your digital business."
                />
                <meta
                    name="keywords"
                    content="blog, marketplace tips, seller tips, development, design, digital products"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-16 md:py-24">
                <div className="relative z-10 container">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <User className="h-4 w-4" />
                            <span>Dev Market Blog</span>
                        </div>
                        <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                            Insights & Stories from
                            <span className="block text-primary">
                                Our Community
                            </span>
                        </h1>
                        <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg">
                            Discover tips from top sellers, development trends,
                            design inspiration, and stories that help you grow
                            your digital business.
                        </p>
                    </div>
                </div>

                {/* Background decoration */}
                <div className="absolute inset-0 -z-10 opacity-20">
                    <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
                    <div className="absolute top-1/3 right-1/4 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
                </div>
            </section>

            {/* Featured Post Section */}
            {featuredPost && (
                <section className="border-b py-12 md:py-16">
                    <div className="container">
                        <div className="mb-8 flex items-center gap-2">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
                            <span className="text-sm font-medium text-muted-foreground">
                                Featured Article
                            </span>
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
                        </div>

                        <Card className="group overflow-hidden border-2 transition-all hover:border-primary/50 hover:shadow-lg">
                            <div className="grid md:grid-cols-2">
                                <div className="aspect-video md:aspect-auto overflow-hidden">
                                    <img
                                        src={featuredPost.featuredImage}
                                        alt={featuredPost.title}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                </div>
                                <CardContent className="flex flex-col justify-center p-8">
                                    <Badge className="mb-4 w-fit">
                                        {featuredPost.category.name}
                                    </Badge>
                                    <h2 className="mb-4 text-2xl font-bold md:text-3xl">
                                        {featuredPost.title}
                                    </h2>
                                    <p className="mb-6 text-muted-foreground">
                                        {featuredPost.excerpt}
                                    </p>
                                    <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-2">
                                            <img
                                                src={featuredPost.author.avatar}
                                                alt={featuredPost.author.name}
                                                className="h-6 w-6 rounded-full"
                                            />
                                            <span>
                                                {featuredPost.author.name}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            {formatDate(featuredPost.publishedAt)}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-4 w-4" />
                                            {featuredPost.readTime} min read
                                        </div>
                                    </div>
                                    <Button asChild className="w-fit gap-2">
                                        <Link
                                            href={`/blog/${featuredPost.slug}`}
                                        >
                                            Read Article
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                </CardContent>
                            </div>
                        </Card>
                    </div>
                </section>
            )}

            {/* Main Content */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="grid gap-8 lg:grid-cols-4">
                        {/* Posts Grid */}
                        <div className="lg:col-span-3">
                            <div className="mb-8 flex items-center justify-between">
                                <h2 className="text-2xl font-bold">
                                    Latest Articles
                                </h2>
                                <span className="text-sm text-muted-foreground">
                                    Showing {posts.length} articles
                                </span>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {posts.map((post) => (
                                    <Link
                                        key={post.id}
                                        href={`/blog/${post.slug}`}
                                        className="group flex flex-col overflow-hidden rounded-lg border-2 bg-card text-card-foreground shadow-sm transition-all hover:border-primary/50 hover:shadow-lg"
                                    >
                                        <div className="aspect-video overflow-hidden">
                                            <img
                                                src={post.featuredImage}
                                                alt={post.title}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        </div>
                                        <div className="flex flex-1 flex-col p-6">
                                            {post.category && (
                                                <Badge
                                                    variant="secondary"
                                                    className="mb-2 w-fit"
                                                >
                                                    {post.category.name}
                                                </Badge>
                                            )}
                                            <h3 className="mb-2 line-clamp-2 text-lg font-semibold leading-none tracking-tight hover:text-primary">
                                                {post.title}
                                            </h3>
                                            <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
                                                {post.excerpt}
                                            </p>
                                            <div className="mt-auto flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                                {post.author && (
                                                    <>
                                                        <div className="flex items-center gap-1">
                                                            <img
                                                                src={post.author.avatar}
                                                                alt={post.author.name}
                                                                className="h-5 w-5 rounded-full"
                                                            />
                                                            <span>
                                                                {post.author.name}
                                                            </span>
                                                        </div>
                                                        <span>•</span>
                                                    </>
                                                )}
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {formatDate(post.publishedAt)}
                                                </div>
                                                <span>•</span>
                                                <div className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {post.readTime} min
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Load More Button */}
                            <div className="mt-12 text-center">
                                <Button variant="outline" size="lg">
                                    Load More Articles
                                </Button>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-8">
                            {/* Categories */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Categories
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {categories.map((category) => (
                                            <Link
                                                key={category.id}
                                                href={`/blog?category=${category.slug}`}
                                                className="flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted"
                                            >
                                                <span>{category.name}</span>
                                                <Badge variant="secondary">
                                                    {category.count}
                                                </Badge>
                                            </Link>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Newsletter */}
                            <Card className="border-primary/20 bg-primary/5">
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Stay Updated
                                    </CardTitle>
                                    <CardDescription>
                                        Get the latest articles delivered to
                                        your inbox.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <input
                                            type="email"
                                            name="newsletter-email"
                                            id="newsletter-email-blog"
                                            autoComplete="email"
                                            placeholder="Enter your email"
                                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                        />
                                        <Button className="w-full">
                                            Subscribe
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Popular Tags */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Popular Topics
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            'WordPress',
                                            'React',
                                            'Design',
                                            'Marketing',
                                            'SEO',
                                            'Laravel',
                                            'Mobile',
                                            'SaaS',
                                        ].map((tag) => (
                                            <Badge
                                                key={tag}
                                                variant="outline"
                                                className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                                            >
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
