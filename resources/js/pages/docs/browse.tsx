/**
 * How to Browse Products Documentation
 * Detailed guide on searching and filtering products
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { ArrowRight, Search, Filter, SortAsc, Eye, Star, Clock, Tag, ChevronDown, Grid, List } from 'lucide-react';

export default function BrowsePage() {
    const searchFeatures = [
        {
            icon: Search,
            title: 'Keyword Search',
            description: 'Enter keywords to find products matching your needs',
        },
        {
            icon: Filter,
            title: 'Advanced Filters',
            description: 'Narrow results by category, price, rating, and more',
        },
        {
            icon: SortAsc,
            title: 'Smart Sorting',
            description: 'Order results by relevance, price, popularity, or date',
        },
        {
            icon: Eye,
            title: 'Quick Preview',
            description: 'Preview products without leaving the search results',
        },
    ];

    const filterCategories = [
        { name: 'Category', options: ['PHP Scripts', 'WordPress', 'JavaScript', 'Mobile', 'Graphics', 'HTML/CSS'] },
        { name: 'Price Range', options: ['Under $10', '$10-$25', '$25-$50', '$50-$100', 'Over $100'] },
        { name: 'Rating', options: ['4+ Stars', '3+ Stars', 'Any Rating'] },
        { name: 'Date Added', options: ['Last Week', 'Last Month', 'Last 3 Months', 'Any Time'] },
        { name: 'Sales', options: ['1000+ Sales', '500+ Sales', '100+ Sales', 'Any'] },
    ];

    return (
        <DocLayout
            title="How to Browse Products"
            description="Master the search and filtering tools to find exactly what you need on Dev Market."
            articleId="browse"
            readTime="3 min"
            keywords="browse products, search, filter, find products, Dev Market search"
        >
            <DocSection>
                <DocParagraph>
                    With thousands of products available, finding the right one can seem overwhelming. 
                    This guide will teach you how to use our powerful search and filtering tools to 
                    quickly locate exactly what you need.
                </DocParagraph>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Search Features</DocHeading>
                <DocParagraph>
                    Our search system is designed to help you find products quickly and accurately:
                </DocParagraph>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    {searchFeatures.map((feature, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="flex items-start gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <feature.icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{feature.title}</h3>
                                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Using the Search Bar</DocHeading>
                <DocParagraph>
                    The search bar is your fastest route to finding products. Here's how to get the most out of it:
                </DocParagraph>
                <DocList items={[
                    'Start typing to see instant suggestions',
                    'Use specific technology names (e.g., "Laravel API", "React dashboard")',
                    'Include feature keywords (e.g., "authentication", "payment gateway")',
                    'Use quotes for exact phrase matching',
                    'Combine multiple terms for more specific results',
                ]} />
                <DocNote type="tip">
                    Search results are ranked by relevance, considering factors like title matches, tags, descriptions, and popularity.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Filter Options</DocHeading>
                <DocParagraph>
                    Filters help you narrow down results to match your specific requirements:
                </DocParagraph>
                <div className="mb-6 space-y-3">
                    {filterCategories.map((filter, index) => (
                        <Card key={index} className="border">
                            <CardContent className="p-4">
                                <h4 className="mb-2 font-semibold">{filter.name}</h4>
                                <div className="flex flex-wrap gap-2">
                                    {filter.options.map((option, i) => (
                                        <span
                                            key={i}
                                            className="rounded-full bg-muted px-3 py-1 text-xs"
                                        >
                                            {option}
                                        </span>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Sorting Results</DocHeading>
                <DocParagraph>
                    Change the order of search results based on your priorities:
                </DocParagraph>
                <div className="mb-6 grid gap-3 sm:grid-cols-2">
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Star className="h-5 w-5 text-yellow-500" />
                            <div>
                                <h4 className="text-sm font-semibold">Best Rated</h4>
                                <p className="text-xs text-muted-foreground">Highest customer ratings first</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Tag className="h-5 w-5 text-green-500" />
                            <div>
                                <h4 className="text-sm font-semibold">Best Selling</h4>
                                <p className="text-xs text-muted-foreground">Most popular products first</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Clock className="h-5 w-5 text-blue-500" />
                            <div>
                                <h4 className="text-sm font-semibold">Newest</h4>
                                <p className="text-xs text-muted-foreground">Latest additions first</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <ArrowRight className="h-5 w-5 text-purple-500" />
                            <div>
                                <h4 className="text-sm font-semibold">Price</h4>
                                <p className="text-xs text-muted-foreground">Low to high or high to low</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>View Options</DocHeading>
                <DocParagraph>
                    Choose how you want to view search results:
                </DocParagraph>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    <Card className="border-2">
                        <CardContent className="p-4">
                            <div className="mb-3 flex items-center gap-2">
                                <Grid className="h-5 w-5 text-primary" />
                                <h4 className="font-semibold">Grid View</h4>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                See multiple products at a glance with thumbnail images. 
                                Great for browsing and visual comparison.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="p-4">
                            <div className="mb-3 flex items-center gap-2">
                                <List className="h-5 w-5 text-primary" />
                                <h4 className="font-semibold">List View</h4>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                View products in a list with more details visible. 
                                Better for reading descriptions without clicking.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Saving Your Favorites</DocHeading>
                <DocParagraph>
                    Found products you like but not ready to buy? Save them for later:
                </DocParagraph>
                <DocList items={[
                    'Click the heart icon on any product to add it to your favorites',
                    'Favorites are saved to your account and accessible from your dashboard',
                    'Create collections to organize saved products by project or category',
                    'Get notified when favorited products go on sale or are updated',
                ]} />
                <DocNote type="info">
                    You need to be logged in to save favorites. Create a free account if you haven't already.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Quick Navigation Links</DocHeading>
                <DocParagraph>
                    Jump directly to popular sections of the marketplace:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/products"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">All Products</h4>
                            <p className="text-sm text-muted-foreground">Browse everything</p>
                        </div>
                        <ChevronDown className="h-5 w-5 rotate-[-90deg] text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/categories"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Categories</h4>
                            <p className="text-sm text-muted-foreground">Browse by type</p>
                        </div>
                        <ChevronDown className="h-5 w-5 rotate-[-90deg] text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/popular"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Popular Items</h4>
                            <p className="text-sm text-muted-foreground">Trending now</p>
                        </div>
                        <ChevronDown className="h-5 w-5 rotate-[-90deg] text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/new-arrivals"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">New Arrivals</h4>
                            <p className="text-sm text-muted-foreground">Fresh additions</p>
                        </div>
                        <ChevronDown className="h-5 w-5 rotate-[-90deg] text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Found something you like? Learn how to make your purchase:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/purchase"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Making a Purchase</h4>
                            <p className="text-sm text-muted-foreground">Complete your order</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/licenses"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">License Types</h4>
                            <p className="text-sm text-muted-foreground">Choose the right license</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
