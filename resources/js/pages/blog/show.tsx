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
import { type BlogPost } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    Clock,
    Facebook,
    Linkedin,
    Share2,
    Twitter,
} from 'lucide-react';

interface BlogShowProps {
    post: BlogPost;
    relatedPosts: BlogPost[];
}

export default function BlogShow({ post, relatedPosts }: BlogShowProps) {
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
                <title>{(post.title || 'Blog Post') + ' - Dev Market Blog'}</title>
                <meta name="description" content={post.excerpt || ''} />
                <meta property="og:title" content={post.title || ''} />
                <meta property="og:description" content={post.excerpt || ''} />
                <meta property="og:image" content={post.featuredImage || ''} />
                <meta property="og:type" content="article" />
                <meta
                    property="article:published_time"
                    content={post.publishedAt || ''}
                />
                <meta
                    property="article:author"
                    content={post.author?.name || ''}
                />
            </Head>

            <MarketplaceHeader />

            {/* Article Header */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-16 md:py-24">
                <div className="relative z-10 container">
                    <div className="mx-auto max-w-4xl">
                        {/* Back Link */}
                        <Link
                            href="/blog"
                            className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Blog
                        </Link>

                        {/* Category & Meta */}
                        <div className="mb-6 flex flex-wrap items-center gap-4">
                            <Badge>{post.category.name}</Badge>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                {formatDate(post.publishedAt)}
                            </div>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Clock className="h-4 w-4" />
                                {post.readTime} min read
                            </div>
                        </div>

                        {/* Title */}
                        <h1 className="mb-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            {post.title}
                        </h1>

                        {/* Excerpt */}
                        <p className="mb-8 text-lg text-muted-foreground md:text-xl">
                            {post.excerpt}
                        </p>

                        {/* Author */}
                        <div className="flex items-center gap-4">
                            <img
                                src={post.author.avatar}
                                alt={post.author.name}
                                className="h-12 w-12 rounded-full"
                            />
                            <div>
                                <div className="font-semibold">
                                    {post.author.name}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    {post.author.role}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Background decoration */}
                <div className="absolute inset-0 -z-10 opacity-20">
                    <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
                    <div className="absolute top-1/3 right-1/4 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
                </div>
            </section>

            {/* Featured Image */}
            <section className="border-b">
                <div className="container py-8">
                    <div className="mx-auto max-w-4xl">
                        <div className="aspect-video overflow-hidden rounded-xl">
                            <img
                                src={post.featuredImage}
                                alt={post.title}
                                className="h-full w-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Article Content */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-4xl">
                        <div className="grid gap-12 lg:grid-cols-3">
                            {/* Main Content */}
                            <div className="lg:col-span-2">
                                {/* Article Body */}
                                <article
                                    className="prose prose-neutral max-w-none dark:prose-invert"
                                    dangerouslySetInnerHTML={{
                                        __html: post.content,
                                    }}
                                />

                                {/* Share Section */}
                                <div className="mt-12 border-t pt-8">
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <div>
                                            <h3 className="mb-1 font-semibold">
                                                Share this article
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                Help others discover this
                                                content
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                asChild
                                            >
                                                <a
                                                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <Twitter className="h-4 w-4" />
                                                    <span className="sr-only">
                                                        Share on Twitter
                                                    </span>
                                                </a>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                asChild
                                            >
                                                <a
                                                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <Facebook className="h-4 w-4" />
                                                    <span className="sr-only">
                                                        Share on Facebook
                                                    </span>
                                                </a>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                asChild
                                            >
                                                <a
                                                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <Linkedin className="h-4 w-4" />
                                                    <span className="sr-only">
                                                        Share on LinkedIn
                                                    </span>
                                                </a>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => {
                                                    if (
                                                        navigator.share &&
                                                        typeof window !==
                                                            'undefined'
                                                    ) {
                                                        navigator.share({
                                                            title: post.title,
                                                            text: post.excerpt,
                                                            url: window.location
                                                                .href,
                                                        });
                                                    }
                                                }}
                                            >
                                                <Share2 className="h-4 w-4" />
                                                <span className="sr-only">
                                                    Share
                                                </span>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sidebar */}
                            <div className="space-y-8">
                                {/* Author Card */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">
                                            About the Author
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center gap-4">
                                            <img
                                                src={post.author.avatar}
                                                alt={post.author.name}
                                                className="h-16 w-16 rounded-full"
                                            />
                                            <div>
                                                <div className="font-semibold">
                                                    {post.author.name}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {post.author.role}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Newsletter */}
                                <Card className="border-primary/20 bg-primary/5">
                                    <CardHeader>
                                        <CardTitle className="text-lg">
                                            Enjoyed this article?
                                        </CardTitle>
                                        <CardDescription>
                                            Subscribe to get more insights
                                            delivered to your inbox.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            <input
                                                type="email"
                                                name="newsletter-email"
                                                id="newsletter-email-sidebar"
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
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Related Articles */}
            {relatedPosts.length > 0 && (
                <section className="border-t bg-muted/20 py-12 md:py-16">
                    <div className="container">
                        <div className="mx-auto max-w-4xl">
                            <h2 className="mb-8 text-2xl font-bold">
                                Related Articles
                            </h2>
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {relatedPosts.map((relatedPost) => (
                                    <Card
                                        key={relatedPost.id}
                                        className="group flex flex-col overflow-hidden border-2 transition-all hover:border-primary/50 hover:shadow-lg"
                                    >
                                        <div className="aspect-video overflow-hidden">
                                            <img
                                                src={relatedPost.featuredImage}
                                                alt={relatedPost.title}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        </div>
                                        <CardHeader className="flex-1">
                                            <Badge
                                                variant="secondary"
                                                className="mb-2 w-fit"
                                            >
                                                {relatedPost.category.name}
                                            </Badge>
                                            <CardTitle className="line-clamp-2 text-lg">
                                                <Link
                                                    href={`/blog/${relatedPost.slug}`}
                                                    className="hover:text-primary"
                                                >
                                                    {relatedPost.title}
                                                </Link>
                                            </CardTitle>
                                            <CardDescription className="line-clamp-2">
                                                {relatedPost.excerpt}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="pt-0">
                                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {formatDate(
                                                        relatedPost.publishedAt,
                                                    )}
                                                </div>
                                                <span>•</span>
                                                <div className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {relatedPost.readTime} min
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            <MarketplaceFooter />
        </>
    );
}
