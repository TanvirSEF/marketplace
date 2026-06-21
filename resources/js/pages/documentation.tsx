import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    FileText,
    HelpCircle,
    Home,
    Search,
    Zap,
    ChevronRight,
    ArrowRight,
    Clock,
} from 'lucide-react';
import {
    docCategories,
    featuredArticles as defaultFeaturedArticles,
    type DocCategory,
    type DocArticle,
} from '@/data/documentation-data';

interface DocumentationPageProps {
    categories?: DocCategory[];
    featured?: DocArticle[];
}

export default function DocumentationPage({
    categories,
    featured,
}: DocumentationPageProps) {
    const displayCategories = categories || docCategories;
    const displayFeatured = featured || defaultFeaturedArticles;

    return (
        <>
            <Head>
                <title>Documentation - Dev Market</title>
                <meta
                    name="description"
                    content="Comprehensive documentation for Dev Market. Learn how to buy, sell, and integrate with our platform."
                />
                <meta
                    name="keywords"
                    content="documentation, guides, tutorials, API, Dev Market docs"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <BookOpen className="h-4 w-4" />
                            <span>Documentation</span>
                        </div>
                        <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            Dev Market Docs
                        </h1>
                        <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
                            Everything you need to know about using Dev Market.
                            From getting started to advanced API integration.
                        </p>

                        {/* Search Bar */}
                        <div className="mx-auto max-w-xl">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    type="search"
                                    placeholder="Search documentation..."
                                    className="h-12 w-full rounded-full border bg-background pl-12 pr-4 text-sm shadow-sm transition-shadow focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Breadcrumb */}
            <section className="border-b bg-muted/30 py-3">
                <div className="container">
                    <nav className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Link href="/" className="hover:text-foreground">
                            <Home className="h-4 w-4" />
                        </Link>
                        <ChevronRight className="h-4 w-4" />
                        <span className="font-medium text-foreground">Documentation</span>
                    </nav>
                </div>
            </section>

            {/* Featured Articles */}
            <section className="border-b py-10">
                <div className="container">
                    <h2 className="mb-6 text-xl font-bold">Featured Articles</h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {displayFeatured.map((article, index) => (
                            <a
                                key={index}
                                href={article.href}
                                className="group flex items-center justify-between rounded-lg border bg-card p-4 transition-all hover:border-primary hover:shadow-sm"
                            >
                                <div className="flex items-center gap-3">
                                    <FileText className="h-5 w-5 text-primary" />
                                    <div>
                                        <p className="font-medium">{article.title}</p>
                                        {article.readTime && (
                                            <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                                <Clock className="h-3 w-3" />
                                                {article.readTime}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-all group-hover:opacity-100" />
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="grid gap-12 lg:grid-cols-4">
                        {/* Sidebar Navigation */}
                        <aside className="lg:col-span-1">
                            <Card className="sticky top-24 border-2 bg-muted/30">
                                <CardContent className="p-4">
                                    <h3 className="mb-4 font-semibold">Categories</h3>
                                    <nav className="space-y-1">
                                        {displayCategories.map((category) => (
                                            <a
                                                key={category.id}
                                                href={`#${category.id}`}
                                                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                                            >
                                                <category.icon className="h-4 w-4" />
                                                {category.title}
                                            </a>
                                        ))}
                                    </nav>

                                    <div className="mt-6 border-t pt-6">
                                        <h3 className="mb-4 font-semibold">Quick Links</h3>
                                        <div className="space-y-2">
                                            <Link
                                                href="/help"
                                                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                                            >
                                                <HelpCircle className="h-4 w-4" />
                                                Help Center
                                            </Link>
                                            <Link
                                                href="/support"
                                                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                                            >
                                                <Zap className="h-4 w-4" />
                                                Contact Support
                                            </Link>
                                            <Link
                                                href="/faqs"
                                                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                                            >
                                                <HelpCircle className="h-4 w-4" />
                                                FAQs
                                            </Link>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </aside>

                        {/* Documentation Content */}
                        <div className="lg:col-span-3">
                            <div className="space-y-12">
                                {displayCategories.map((category) => (
                                    <article
                                        key={category.id}
                                        id={category.id}
                                        className="scroll-mt-24"
                                    >
                                        <div className="mb-6 flex items-center gap-4">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                                                <category.icon className="h-6 w-6 text-primary" />
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-bold">
                                                    {category.title}
                                                </h2>
                                                <p className="text-muted-foreground">
                                                    {category.description}
                                                </p>
                                            </div>
                                        </div>

                                        <Card className="border-2">
                                            <CardContent className="p-0">
                                                <ul className="divide-y">
                                                    {category.articles.map(
                                                        (article, articleIndex) => (
                                                            <li key={articleIndex}>
                                                                <a
                                                                    href={article.href}
                                                                    className="flex items-center justify-between p-4 transition-colors hover:bg-muted/50"
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <FileText className="h-5 w-5 text-muted-foreground" />
                                                                        <span className="font-medium">
                                                                            {article.title}
                                                                        </span>
                                                                        {article.isNew && (
                                                                            <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/10">
                                                                                New
                                                                            </Badge>
                                                                        )}
                                                                    </div>
                                                                    <div className="flex items-center gap-3">
                                                                        {article.readTime && (
                                                                            <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                                                                <Clock className="h-3.5 w-3.5" />
                                                                                {article.readTime}
                                                                            </span>
                                                                        )}
                                                                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                                                    </div>
                                                                </a>
                                                            </li>
                                                        )
                                                    )}
                                                </ul>
                                            </CardContent>
                                        </Card>
                                    </article>
                                ))}
                            </div>

                            {/* Need Help Section */}
                            <Card className="mt-12 border-2 border-primary/20 bg-primary/5">
                                <CardContent className="flex flex-col items-center p-8 text-center sm:flex-row sm:text-left">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 sm:mb-0 sm:mr-6">
                                        <HelpCircle className="h-7 w-7 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="mb-2 text-xl font-semibold">
                                            Need More Help?
                                        </h3>
                                        <p className="mb-4 text-muted-foreground">
                                            Can't find what you're looking for? Our support
                                            team is ready to assist you.
                                        </p>
                                        <div className="flex flex-col gap-3 sm:flex-row">
                                            <Button asChild>
                                                <Link href="/support">Contact Support</Link>
                                            </Button>
                                            <Button variant="outline" asChild>
                                                <Link href="/help">Visit Help Center</Link>
                                            </Button>
                                        </div>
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
