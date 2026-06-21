import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, Share2, Twitter, Linkedin, Facebook } from 'lucide-react';

interface PressRelease {
    id: number;
    title: string;
    date: string;
    excerpt: string;
    category: string;
    featured: boolean;
    content: string;
}

interface PressShowPageProps {
    pressRelease: PressRelease;
}

export default function PressShowPage({ pressRelease }: PressShowPageProps) {
    // Handle case where pressRelease might be undefined
    if (!pressRelease) {
        return (
            <>
                <Head>
                    <title>Press Release Not Found - Dev Market</title>
                </Head>
                <MarketplaceHeader />
                <div className="container py-16 text-center">
                    <h1 className="text-2xl font-bold">Press Release Not Found</h1>
                    <p className="mt-4 text-muted-foreground">The requested press release could not be found.</p>
                    <Button className="mt-6" asChild>
                        <Link href="/press">Back to Press Room</Link>
                    </Button>
                </div>
                <MarketplaceFooter />
            </>
        );
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'Company News':
                return 'default';
            case 'Product News':
                return 'secondary';
            case 'Awards':
                return 'outline';
            default:
                return 'default';
        }
    };

    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const shareTitle = pressRelease.title;

    const shareLinks = {
        twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(shareUrl)}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    };

    return (
        <>
            <Head>
                <title>{`${pressRelease.title} - Dev Market Press`}</title>
                <meta name="description" content={pressRelease.excerpt || ''} />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="border-b bg-muted/30 py-8 md:py-12">
                <div className="container">
                    <div className="mx-auto max-w-3xl">
                        <Button variant="ghost" size="sm" asChild className="mb-6">
                            <Link href="/press" className="gap-2">
                                <ArrowLeft className="h-4 w-4" />
                                Back to Press Room
                            </Link>
                        </Button>

                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <Badge variant={getCategoryColor(pressRelease.category)}>
                                {pressRelease.category}
                            </Badge>
                            <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                {formatDate(pressRelease.date)}
                            </span>
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                            {pressRelease.title}
                        </h1>

                        <p className="mt-4 text-lg text-muted-foreground">
                            {pressRelease.excerpt}
                        </p>
                    </div>
                </div>
            </section>

            {/* Article Content */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl">
                        <article className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-xl prose-h2:mt-8 prose-p:text-muted-foreground prose-p:leading-relaxed prose-li:text-muted-foreground prose-ul:my-4">
                            <div dangerouslySetInnerHTML={{ __html: pressRelease.content }} />
                        </article>

                        {/* Share Section */}
                        <Card className="mt-12 border-2 bg-muted/30">
                            <CardContent className="p-6">
                                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                                    <div className="flex items-center gap-2">
                                        <Share2 className="h-5 w-5 text-muted-foreground" />
                                        <span className="font-medium">Share this article</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" asChild>
                                            <a
                                                href={shareLinks.twitter}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="gap-2"
                                            >
                                                <Twitter className="h-4 w-4" />
                                                Twitter
                                            </a>
                                        </Button>
                                        <Button variant="outline" size="sm" asChild>
                                            <a
                                                href={shareLinks.linkedin}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="gap-2"
                                            >
                                                <Linkedin className="h-4 w-4" />
                                                LinkedIn
                                            </a>
                                        </Button>
                                        <Button variant="outline" size="sm" asChild>
                                            <a
                                                href={shareLinks.facebook}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="gap-2"
                                            >
                                                <Facebook className="h-4 w-4" />
                                                Facebook
                                            </a>
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Back to Press Room */}
                        <div className="mt-8 text-center">
                            <Button variant="outline" asChild>
                                <Link href="/press" className="gap-2">
                                    <ArrowLeft className="h-4 w-4" />
                                    View All Press Releases
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Media Contact CTA */}
            <section className="border-t bg-muted/20 py-12">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <h2 className="mb-2 text-xl font-semibold">Media Inquiries</h2>
                        <p className="mb-4 text-muted-foreground">
                            For press inquiries or additional information, contact our communications team.
                        </p>
                        <Button asChild>
                            <a href="mailto:press@devmarket.com">Contact Press Team</a>
                        </Button>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
