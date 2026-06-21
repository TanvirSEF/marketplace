/**
 * Navigating the Marketplace Documentation
 * Guide to browsing and discovering products on Dev Market
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { ArrowRight, Search, Filter, Grid, List, Star, Clock, TrendingUp, Tag, ChevronDown, Eye } from 'lucide-react';

export default function NavigationPage() {
    const navigationMethods = [
        {
            icon: Search,
            title: 'Search Bar',
            description: 'Use keywords to find specific products instantly',
        },
        {
            icon: Grid,
            title: 'Category Browsing',
            description: 'Browse products organized by type and purpose',
        },
        {
            icon: TrendingUp,
            title: 'Trending & Popular',
            description: 'Discover what\'s hot in the marketplace',
        },
        {
            icon: Filter,
            title: 'Advanced Filters',
            description: 'Narrow down results with precise filters',
        },
    ];

    const searchTips = [
        'Use specific keywords related to what you\'re looking for',
        'Include technology names (e.g., "React", "Laravel", "WordPress")',
        'Try different variations of your search terms',
        'Use quotes for exact phrase matching',
        'Combine multiple keywords for more specific results',
    ];

    const filterOptions = [
        { name: 'Category', description: 'Filter by product type (Scripts, Themes, Plugins, etc.)' },
        { name: 'Price Range', description: 'Set minimum and maximum price limits' },
        { name: 'Rating', description: 'Show only products with specific minimum ratings' },
        { name: 'Date Added', description: 'Filter by when products were added' },
        { name: 'Sales Count', description: 'Sort by popularity or sales volume' },
        { name: 'Compatibility', description: 'Filter by platform or framework compatibility' },
    ];

    const sortingOptions = [
        { name: 'Best Selling', description: 'Products with the most sales' },
        { name: 'Newest', description: 'Most recently added products' },
        { name: 'Best Rated', description: 'Highest average customer ratings' },
        { name: 'Price: Low to High', description: 'Most affordable first' },
        { name: 'Price: High to Low', description: 'Premium products first' },
        { name: 'Trending', description: 'Products gaining popularity' },
    ];

    return (
        <DocLayout
            title="Navigating the Marketplace"
            description="Learn how to efficiently browse, search, and discover products on Dev Market."
            articleId="navigation"
            readTime="4 min"
            keywords="browse products, search, navigation, filters, categories, Dev Market"
        >
            <DocSection>
                <DocParagraph>
                    Dev Market hosts thousands of digital products, and finding exactly what you need 
                    is easy with our powerful navigation tools. This guide will teach you how to efficiently 
                    browse, search, and filter products to discover the perfect solutions for your projects.
                </DocParagraph>

                <DocNote type="info">
                    New products are added daily. Use the "New Arrivals" section to stay updated with the latest additions.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Navigation Methods</DocHeading>
                <DocParagraph>
                    There are several ways to explore products on Dev Market:
                </DocParagraph>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    {navigationMethods.map((method, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="flex items-start gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <method.icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{method.title}</h3>
                                    <p className="text-sm text-muted-foreground">{method.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Using the Search Bar</DocHeading>
                <DocParagraph>
                    The search bar is the fastest way to find specific products. Located at the top of every page, 
                    it provides instant results as you type.
                </DocParagraph>
                
                <Card className="mb-6 border-2">
                    <CardContent className="p-5">
                        <h4 className="mb-3 font-semibold">Search Tips</h4>
                        <ul className="space-y-2">
                            {searchTips.map((tip, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm">
                                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

                <DocNote type="tip">
                    Search results are sorted by relevance by default. You can change the sorting order using the dropdown in the results page.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Browsing by Category</DocHeading>
                <DocParagraph>
                    Categories help you explore products organized by type. Each category contains subcategories 
                    for more granular browsing.
                </DocParagraph>
                
                <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {['PHP Scripts', 'WordPress', 'JavaScript', 'Mobile Apps', 'HTML/CSS', 'Graphics'].map((category, index) => (
                        <Link
                            key={index}
                            href={`/categories/${category.toLowerCase().replace('/', '-')}`}
                            className="group flex items-center justify-between rounded-lg border p-3 transition-colors hover:border-primary hover:bg-muted/50"
                        >
                            <span className="font-medium">{category}</span>
                            <ChevronDown className="h-4 w-4 rotate-[-90deg] text-muted-foreground group-hover:text-primary" />
                        </Link>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Using Filters</DocHeading>
                <DocParagraph>
                    Filters help you narrow down search results to find exactly what you're looking for. 
                    The filter sidebar appears on search and category pages.
                </DocParagraph>
                
                <div className="mb-6 space-y-3">
                    {filterOptions.map((filter, index) => (
                        <Card key={index} className="border">
                            <CardContent className="flex items-center gap-4 p-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-muted">
                                    <Filter className="h-4 w-4 text-muted-foreground" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold">{filter.name}</h4>
                                    <p className="text-xs text-muted-foreground">{filter.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <DocNote type="info">
                    You can combine multiple filters to get highly specific results. Active filters are shown at the top of the results.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Sorting Options</DocHeading>
                <DocParagraph>
                    Sort your results to find products that match your priorities:
                </DocParagraph>
                
                <div className="mb-6 grid gap-3 sm:grid-cols-2">
                    {sortingOptions.map((option, index) => (
                        <Card key={index} className="border">
                            <CardContent className="p-3">
                                <h4 className="text-sm font-semibold">{option.name}</h4>
                                <p className="text-xs text-muted-foreground">{option.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Product Cards</DocHeading>
                <DocParagraph>
                    Each product is displayed as a card containing key information to help you make quick decisions:
                </DocParagraph>
                
                <div className="mb-6 space-y-3">
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Eye className="h-5 w-5 text-primary" />
                            <div>
                                <h4 className="text-sm font-semibold">Preview Image</h4>
                                <p className="text-xs text-muted-foreground">Visual representation of the product</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Star className="h-5 w-5 text-yellow-500" />
                            <div>
                                <h4 className="text-sm font-semibold">Rating & Reviews</h4>
                                <p className="text-xs text-muted-foreground">Average rating and number of reviews</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Tag className="h-5 w-5 text-green-500" />
                            <div>
                                <h4 className="text-sm font-semibold">Price</h4>
                                <p className="text-xs text-muted-foreground">Starting price with license options</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Clock className="h-5 w-5 text-blue-500" />
                            <div>
                                <h4 className="text-sm font-semibold">Last Updated</h4>
                                <p className="text-xs text-muted-foreground">When the product was last updated</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>View Modes</DocHeading>
                <DocParagraph>
                    Switch between different view modes to customize how products are displayed:
                </DocParagraph>
                
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    <Card className="border-2">
                        <CardContent className="p-4">
                            <div className="mb-3 flex items-center gap-2">
                                <Grid className="h-5 w-5 text-primary" />
                                <h4 className="font-semibold">Grid View</h4>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Default view showing multiple products in a grid layout. 
                                Great for browsing and comparing multiple products at once.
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
                                Expanded view with more details per product. 
                                Ideal when you need more information before clicking through.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Saving Favorites</DocHeading>
                <DocParagraph>
                    Found something interesting but not ready to buy? Save it to your favorites:
                </DocParagraph>
                <DocList items={[
                    'Click the heart icon on any product card to add it to favorites',
                    'Access your favorites from your dashboard anytime',
                    'Get notified when favorited products go on sale',
                    'Organize favorites into custom collections',
                ]} />
                <DocNote type="tip">
                    You need to be logged in to save favorites. Create a free account to start building your collection.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Quick Links</DocHeading>
                <DocParagraph>
                    Use these quick links to jump directly to popular sections:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/products"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">All Products</h4>
                            <p className="text-sm text-muted-foreground">Browse the complete catalog</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/popular"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Popular Items</h4>
                            <p className="text-sm text-muted-foreground">See what's trending now</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/new-arrivals"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">New Arrivals</h4>
                            <p className="text-sm text-muted-foreground">Latest additions to the marketplace</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/best-sellers"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Best Sellers</h4>
                            <p className="text-sm text-muted-foreground">Top performing products</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Now that you know how to navigate the marketplace, learn more about products and purchasing:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/product-types"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Understanding Product Types</h4>
                            <p className="text-sm text-muted-foreground">Learn about different products</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/purchase"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Making a Purchase</h4>
                            <p className="text-sm text-muted-foreground">Complete your first order</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
