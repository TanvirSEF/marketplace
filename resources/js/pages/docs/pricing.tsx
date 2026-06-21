/**
 * Pricing Your Products Documentation
 * Strategies and best practices for pricing digital products
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocTable } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@inertiajs/react';
import { ArrowRight, DollarSign, BarChart, Target, Zap, Award } from 'lucide-react';

export default function PricingPage() {
    const pricingFactors = [
        {
            icon: BarChart,
            title: 'Market Research',
            description: 'Analyze similar products and their pricing in the marketplace.',
        },
        {
            icon: Target,
            title: 'Target Audience',
            description: 'Consider who your customers are and their budget expectations.',
        },
        {
            icon: Zap,
            title: 'Product Complexity',
            description: 'More complex products with more features can command higher prices.',
        },
        {
            icon: Award,
            title: 'Quality Level',
            description: 'Premium quality products deserve premium pricing.',
        },
    ];

    const pricingStrategies = [
        { name: 'Competitive Pricing', description: 'Price similar to comparable products in the market' },
        { name: 'Value-Based Pricing', description: 'Price based on the value delivered to customers' },
        { name: 'Penetration Pricing', description: 'Start low to gain market share, then increase' },
        { name: 'Premium Pricing', description: 'Higher price for exclusive or high-end products' },
    ];

    const licensePricingExample = [
        ['License Type', 'Multiplier', 'Example Price', 'Use Case'],
        ['Personal', '1x (Base)', '$29', 'Personal projects'],
        ['Commercial', '2x', '$58', 'Client work'],
        ['Extended', '5x', '$145', 'SaaS/Redistribution'],
    ];

    const pricingTips = [
        'Research competitor pricing thoroughly',
        'Consider your product\'s unique value proposition',
        'Factor in ongoing support and update costs',
        'Test different price points',
        'Offer bundle deals for multiple products',
        'Consider promotional pricing for launches',
    ];

    return (
        <DocLayout
            title="Pricing Your Products"
            description="Strategies and best practices for pricing your digital products competitively on Dev Market."
            articleId="pricing"
            readTime="5 min"
            keywords="pricing strategy, product pricing, license pricing, Dev Market seller"
        >
            <DocSection>
                <DocParagraph>
                    Setting the right price for your products is crucial for success. Price too high and 
                    you might miss customers; price too low and you leave money on the table. This guide 
                    will help you find the sweet spot.
                </DocParagraph>

                <DocNote type="info">
                    You can adjust your prices at any time. Many sellers experiment with different price points 
                    to find what works best for their products.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Factors to Consider</DocHeading>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    {pricingFactors.map((factor, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="flex items-start gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <factor.icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{factor.title}</h3>
                                    <p className="text-sm text-muted-foreground">{factor.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Pricing Strategies</DocHeading>
                <DocParagraph>
                    Choose a pricing strategy that aligns with your goals:
                </DocParagraph>
                <div className="mb-6 space-y-3">
                    {pricingStrategies.map((strategy, index) => (
                        <Card key={index} className="border">
                            <CardContent className="p-4">
                                <h4 className="font-semibold">{strategy.name}</h4>
                                <p className="text-sm text-muted-foreground">{strategy.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>License Pricing Structure</DocHeading>
                <DocParagraph>
                    Each license type should be priced differently based on the value and usage rights:
                </DocParagraph>
                <DocTable headers={licensePricingExample[0]} rows={licensePricingExample.slice(1)} />
                <DocNote type="tip">
                    The Personal license price is your "base price." Commercial and Extended licenses 
                    are typically priced at 2x and 5x the base price respectively.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Price Ranges by Category</DocHeading>
                <DocParagraph>
                    Here are typical price ranges for different product categories:
                </DocParagraph>
                <div className="space-y-3">
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-4">
                            <div>
                                <h4 className="font-semibold">PHP Scripts</h4>
                                <p className="text-sm text-muted-foreground">Admin panels, APIs, utilities</p>
                            </div>
                            <Badge variant="secondary">$19 - $99</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-4">
                            <div>
                                <h4 className="font-semibold">WordPress</h4>
                                <p className="text-sm text-muted-foreground">Themes, plugins, addons</p>
                            </div>
                            <Badge variant="secondary">$29 - $79</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-4">
                            <div>
                                <h4 className="font-semibold">JavaScript</h4>
                                <p className="text-sm text-muted-foreground">React, Vue, Angular components</p>
                            </div>
                            <Badge variant="secondary">$15 - $59</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-4">
                            <div>
                                <h4 className="font-semibold">Mobile Apps</h4>
                                <p className="text-sm text-muted-foreground">Templates, UI kits</p>
                            </div>
                            <Badge variant="secondary">$29 - $149</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-4">
                            <div>
                                <h4 className="font-semibold">Graphics</h4>
                                <p className="text-sm text-muted-foreground">UI kits, icons, templates</p>
                            </div>
                            <Badge variant="secondary">$9 - $49</Badge>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Pricing Tips</DocHeading>
                <Card className="mb-6 border-2 border-primary/20 bg-primary/5">
                    <CardContent className="p-5">
                        <ul className="space-y-3">
                            {pricingTips.map((tip, index) => (
                                <li key={index} className="flex items-center gap-2 text-sm">
                                    <DollarSign className="h-4 w-4 shrink-0 text-primary" />
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>When to Adjust Prices</DocHeading>
                <DocParagraph>
                    Consider adjusting your prices in these situations:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold text-green-600">Increase Price</h4>
                            <DocList items={[
                                'After major updates',
                                'High demand with low supply',
                                'Premium positioning',
                                'Strong reviews and ratings',
                            ]} />
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold text-blue-600">Lower Price</h4>
                            <DocList items={[
                                'New product launch',
                                'Competitive pressure',
                                'Bundle promotions',
                                'Seasonal sales',
                            ]} />
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Now that you understand pricing, learn how to manage your sales:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/sales"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Managing Sales</h4>
                            <p className="text-sm text-muted-foreground">Track and optimize performance</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/submission"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Submission Guidelines</h4>
                            <p className="text-sm text-muted-foreground">Submit your first product</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
