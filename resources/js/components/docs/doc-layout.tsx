/**
 * Documentation Layout Component
 * Shared layout for all documentation pages with sidebar navigation
 */

import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    ChevronLeft,
    ChevronRight,
    Clock,
    Code2,
    CreditCard,
    FileText,
    HelpCircle,
    Home,
    Rocket,
    Search,
    ShoppingCart,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import {
    docCategories,
    type DocCategory,
    getArticleNavigation,
} from '@/data/documentation-data';

interface DocLayoutProps {
    children: React.ReactNode;
    title: string;
    description: string;
    articleId: string;
    readTime?: string;
    keywords?: string;
}

export function DocLayout({
    children,
    title,
    description,
    articleId,
    readTime,
    keywords,
}: DocLayoutProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const navigation = getArticleNavigation(articleId);

    const filteredCategories = searchQuery
        ? docCategories.map((category) => ({
              ...category,
              articles: category.articles.filter(
                  (article) =>
                      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      article.description.toLowerCase().includes(searchQuery.toLowerCase())
              ),
          }))
        : docCategories;

    return (
        <>
            <Head title={`${title} - Dev Market Documentation`}>
                <meta name="description" content={description} />
                {keywords && <meta name="keywords" content={keywords} />}
                <meta property="og:title" content={`${title} - Dev Market Documentation`} />
                <meta property="og:description" content={description} />
                <meta property="og:type" content="article" />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-8 md:py-12">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <BookOpen className="h-4 w-4" />
                            <span>Documentation</span>
                        </div>
                        <h1 className="mb-4 text-2xl font-bold tracking-tight text-foreground md:text-3xl lg:text-4xl">
                            {title}
                        </h1>
                        <p className="mx-auto mb-4 max-w-xl text-muted-foreground">
                            {description}
                        </p>
                        {readTime && (
                            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                                <Clock className="h-4 w-4" />
                                <span>{readTime} read</span>
                            </div>
                        )}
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
                        <Link href="/docs" className="hover:text-foreground">
                            Documentation
                        </Link>
                        <ChevronRight className="h-4 w-4" />
                        <span className="font-medium text-foreground">{title}</span>
                    </nav>
                </div>
            </section>

            {/* Main Content */}
            <section className="py-8 md:py-12">
                <div className="container">
                    <div className="grid gap-8 lg:grid-cols-4">
                        {/* Sidebar Navigation */}
                        <aside className="lg:col-span-1">
                            <Card className="sticky top-24 border-2 bg-muted/30">
                                <CardContent className="p-4">
                                    {/* Search */}
                                    <div className="mb-4">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                            <input
                                                type="search"
                                                placeholder="Search docs..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                className="h-9 w-full rounded-md border bg-background pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20"
                                            />
                                        </div>
                                    </div>

                                    <h3 className="mb-4 font-semibold">Categories</h3>
                                    <nav className="space-y-1">
                                        {filteredCategories.map((category) => (
                                            <CategoryNav
                                                key={category.id}
                                                category={category}
                                                currentArticleId={articleId}
                                            />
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
                            <article className="prose prose-neutral dark:prose-invert max-w-none">
                                {children}
                            </article>

                            {/* Navigation */}
                            {(navigation.previous || navigation.next) && (
                                <div className="mt-12 flex flex-col gap-4 border-t pt-8 sm:flex-row">
                                    {navigation.previous ? (
                                        <Link
                                            href={navigation.previous.href}
                                            className="group flex flex-1 items-center gap-4 rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                                        >
                                            <ChevronLeft className="h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-x-1" />
                                            <div className="text-left">
                                                <p className="text-xs text-muted-foreground">
                                                    Previous
                                                </p>
                                                <p className="font-medium">
                                                    {navigation.previous.title}
                                                </p>
                                            </div>
                                        </Link>
                                    ) : (
                                        <div className="flex-1" />
                                    )}
                                    {navigation.next && (
                                        <Link
                                            href={navigation.next.href}
                                            className="group flex flex-1 items-center justify-end gap-4 rounded-lg border p-4 text-right transition-colors hover:border-primary hover:bg-muted/50"
                                        >
                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Next
                                                </p>
                                                <p className="font-medium">
                                                    {navigation.next.title}
                                                </p>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                                        </Link>
                                    )}
                                </div>
                            )}

                            {/* Need Help Section */}
                            <Card className="mt-8 border-2 border-primary/20 bg-primary/5">
                                <CardContent className="flex flex-col items-center p-6 text-center sm:flex-row sm:text-left">
                                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 sm:mb-0 sm:mr-5">
                                        <HelpCircle className="h-6 w-6 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="mb-2 text-lg font-semibold">
                                            Need More Help?
                                        </h3>
                                        <p className="mb-4 text-sm text-muted-foreground">
                                            Can't find what you're looking for? Our support team is
                                            ready to assist you.
                                        </p>
                                        <div className="flex flex-col gap-2 sm:flex-row">
                                            <Button size="sm" asChild>
                                                <Link href="/support">Contact Support</Link>
                                            </Button>
                                            <Button size="sm" variant="outline" asChild>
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

// Category Navigation Component
function CategoryNav({
    category,
    currentArticleId,
}: {
    category: DocCategory;
    currentArticleId: string;
}) {
    const [isOpen, setIsOpen] = useState(
        category.articles.some((article) => article.id === currentArticleId)
    );

    const iconMap: Record<string, React.ElementType> = {
        'getting-started': Rocket,
        'buyer-guide': ShoppingCart,
        'seller-hub': CreditCard,
        'developer-api': Code2,
    };

    const Icon = iconMap[category.id] || FileText;

    return (
        <div className="space-y-1">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
            >
                <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {category.title}
                </div>
                <ChevronRight
                    className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-90' : ''}`}
                />
            </button>
            {isOpen && (
                <div className="ml-4 space-y-1 border-l pl-3">
                    {category.articles.map((article) => (
                        <Link
                            key={article.id}
                            href={article.href}
                            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors ${
                                article.id === currentArticleId
                                    ? 'bg-primary/10 font-medium text-primary'
                                    : 'text-muted-foreground hover:bg-background hover:text-foreground'
                            }`}
                        >
                            {article.title}
                            {article.isNew && (
                                <Badge className="bg-green-500/10 px-1.5 py-0 text-xs text-green-600 hover:bg-green-500/10">
                                    New
                                </Badge>
                            )}
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

// Content Components for rich documentation
export function DocSection({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return <section className={`mb-8 ${className || ''}`}>{children}</section>;
}

export function DocHeading({
    children,
    id,
    level = 2,
}: {
    children: React.ReactNode;
    id?: string;
    level?: 2 | 3 | 4;
}) {
    const sizes = {
        2: 'text-2xl font-bold mb-4 mt-8',
        3: 'text-xl font-semibold mb-3 mt-6',
        4: 'text-lg font-medium mb-2 mt-4',
    };

    if (level === 2) {
        return (
            <h2 id={id} className={sizes[2]}>
                {children}
            </h2>
        );
    }
    if (level === 3) {
        return (
            <h3 id={id} className={sizes[3]}>
                {children}
            </h3>
        );
    }
    return (
        <h4 id={id} className={sizes[4]}>
            {children}
        </h4>
    );
}

export function DocParagraph({ children }: { children: React.ReactNode }) {
    return <p className="mb-4 leading-relaxed text-muted-foreground">{children}</p>;
}

export function DocList({ items, ordered = false }: { items: string[]; ordered?: boolean }) {
    const Tag = ordered ? 'ol' : 'ul';
    return (
        <Tag className={`mb-4 ml-6 space-y-2 ${ordered ? 'list-decimal' : 'list-disc'}`}>
            {items.map((item, index) => (
                <li key={index} className="text-muted-foreground">
                    {item}
                </li>
            ))}
        </Tag>
    );
}

export function DocNote({
    children,
    type = 'info',
}: {
    children: React.ReactNode;
    type?: 'info' | 'warning' | 'tip';
}) {
    const styles = {
        info: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200',
        warning: 'border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-200',
        tip: 'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200',
    };

    const labels = {
        info: 'Note',
        warning: 'Warning',
        tip: 'Pro Tip',
    };

    return (
        <div className={`mb-4 rounded-lg border-l-4 p-4 ${styles[type]}`}>
            <p className="mb-1 font-semibold">{labels[type]}</p>
            <p className="text-sm">{children}</p>
        </div>
    );
}

export function DocCode({
    children,
    language = 'typescript',
}: {
    children: string;
    language?: string;
}) {
    return (
        <pre className="mb-4 overflow-x-auto rounded-lg bg-neutral-900 p-4 text-sm text-neutral-100">
            <code className={`language-${language}`}>{children}</code>
        </pre>
    );
}

export function DocInlineCode({ children }: { children: string }) {
    return (
        <code className="rounded bg-muted px-1.5 py-0.5 text-sm font-mono text-foreground">
            {children}
        </code>
    );
}

export function DocImage({
    src,
    alt,
    caption,
}: {
    src: string;
    alt: string;
    caption?: string;
}) {
    return (
        <figure className="mb-6">
            <img
                src={src}
                alt={alt}
                className="w-full rounded-lg border shadow-sm"
            />
            {caption && (
                <figcaption className="mt-2 text-center text-sm text-muted-foreground">
                    {caption}
                </figcaption>
            )}
        </figure>
    );
}

export function DocTable({
    headers,
    rows,
}: {
    headers: string[];
    rows: string[][];
}) {
    return (
        <div className="mb-6 overflow-x-auto">
            <table className="w-full border-collapse rounded-lg border">
                <thead>
                    <tr className="border-b bg-muted/50">
                        {headers.map((header, index) => (
                            <th
                                key={index}
                                className="border-r px-4 py-3 text-left text-sm font-semibold last:border-r-0"
                            >
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, rowIndex) => (
                        <tr
                            key={rowIndex}
                            className="border-b last:border-b-0"
                        >
                            {row.map((cell, cellIndex) => (
                                <td
                                    key={cellIndex}
                                    className="border-r px-4 py-3 text-sm last:border-r-0"
                                >
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function DocSteps({
    steps,
}: {
    steps: { title: string; description: string; image?: string }[];
}) {
    return (
        <ol className="mb-6 space-y-6">
            {steps.map((step, index) => (
                <li key={index} className="flex gap-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                        {index + 1}
                    </div>
                    <div className="flex-1">
                        <h4 className="mb-1 font-semibold">{step.title}</h4>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                        {step.image && (
                            <img
                                src={step.image}
                                alt={step.title}
                                className="mt-3 rounded-lg border"
                            />
                        )}
                    </div>
                </li>
            ))}
        </ol>
    );
}
