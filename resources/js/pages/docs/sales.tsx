/**
 * Managing Sales Documentation
 * Guide to tracking and optimizing sales performance
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { ArrowRight, TrendingUp, DollarSign, Users, BarChart, MessageSquare, Star, Download, RefreshCw } from 'lucide-react';

export default function SalesPage() {
    const dashboardMetrics = [
        {
            icon: DollarSign,
            title: 'Total Earnings',
            description: 'Your cumulative earnings from all sales',
        },
        {
            icon: TrendingUp,
            title: 'Sales Count',
            description: 'Number of products sold in a given period',
        },
        {
            icon: Users,
            title: 'Unique Buyers',
            description: 'Number of distinct customers',
        },
        {
            icon: BarChart,
            title: 'Conversion Rate',
            description: 'Percentage of visitors who make a purchase',
        },
    ];

    const analyticsFeatures = [
        { feature: 'Sales by Period', description: 'View daily, weekly, monthly, or yearly sales trends' },
        { feature: 'Product Performance', description: 'See which products are selling best' },
        { feature: 'Geographic Data', description: 'Understand where your buyers are located' },
        { feature: 'Referral Sources', description: 'Track how buyers find your products' },
        { feature: 'Revenue Breakdown', description: 'See earnings by license type' },
    ];

    const optimizationTips = [
        'Update products regularly to maintain visibility',
        'Respond to customer questions promptly',
        'Use high-quality preview images',
        'Write detailed, SEO-friendly descriptions',
        'Price competitively based on market research',
        'Encourage satisfied customers to leave reviews',
    ];

    return (
        <DocLayout
            title="Managing Sales"
            description="How to track, manage, and optimize your sales performance on Dev Market."
            articleId="sales"
            readTime="6 min"
            keywords="sales management, analytics, earnings, performance, Dev Market seller"
        >
            <DocSection>
                <DocParagraph>
                    Understanding your sales performance is key to growing your digital product business. 
                    This guide covers the sales dashboard, analytics tools, and strategies to maximize 
                    your earnings on Dev Market.
                </DocParagraph>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Sales Dashboard</DocHeading>
                <DocParagraph>
                    Your seller dashboard provides a comprehensive overview of your sales performance:
                </DocParagraph>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    {dashboardMetrics.map((metric, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="flex items-start gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <metric.icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{metric.title}</h3>
                                    <p className="text-sm text-muted-foreground">{metric.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Analytics Features</DocHeading>
                <DocParagraph>
                    Dive deeper into your sales data with these analytics tools:
                </DocParagraph>
                <div className="mb-6 space-y-3">
                    {analyticsFeatures.map((item, index) => (
                        <Card key={index} className="border">
                            <CardContent className="flex items-center justify-between p-4">
                                <div>
                                    <h4 className="font-semibold">{item.feature}</h4>
                                    <p className="text-sm text-muted-foreground">{item.description}</p>
                                </div>
                                <BarChart className="h-5 w-5 text-muted-foreground" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Managing Customer Support</DocHeading>
                <DocParagraph>
                    Providing good customer support is essential for maintaining positive reviews and repeat buyers:
                </DocParagraph>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Card className="border">
                        <CardContent className="p-4">
                            <div className="mb-3 flex items-center gap-2">
                                <MessageSquare className="h-5 w-5 text-primary" />
                                <h4 className="font-semibold">Comments</h4>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Respond to product questions and comments within 48 hours. 
                                Quick responses improve buyer confidence.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <div className="mb-3 flex items-center gap-2">
                                <Star className="h-5 w-5 text-primary" />
                                <h4 className="font-semibold">Reviews</h4>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Monitor and respond to reviews. Thank positive reviewers 
                                and address concerns from critical reviews professionally.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Handling Refunds</DocHeading>
                <DocParagraph>
                    Our refund policy protects both buyers and sellers:
                </DocParagraph>
                <DocList items={[
                    'Refund requests must be submitted within 30 days of purchase',
                    'Products must not have been downloaded (unless defective)',
                    'Sellers can approve or dispute refund requests',
                    'Disputed refunds are reviewed by our support team',
                    'Approved refunds are deducted from your earnings',
                ]} />
                <DocNote type="warning">
                    Excessive refund rates may affect your seller standing. Ensure product descriptions 
                    accurately represent your products.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Product Updates</DocHeading>
                <DocParagraph>
                    Keeping your products updated improves customer satisfaction and visibility:
                </DocParagraph>
                <div className="space-y-3">
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-4">
                            <RefreshCw className="h-5 w-5 text-primary" />
                            <div>
                                <h4 className="font-semibold">Update Notifications</h4>
                                <p className="text-sm text-muted-foreground">
                                    Buyers receive notifications when you update products
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-4">
                            <Download className="h-5 w-5 text-primary" />
                            <div>
                                <h4 className="font-semibold">Free Updates</h4>
                                <p className="text-sm text-muted-foreground">
                                    Buyers can download updated versions at no extra cost
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-4">
                            <TrendingUp className="h-5 w-5 text-primary" />
                            <div>
                                <h4 className="font-semibold">Visibility Boost</h4>
                                <p className="text-sm text-muted-foreground">
                                    Recently updated products get a visibility boost in search
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Optimization Tips</DocHeading>
                <Card className="mb-6 border-2 border-primary/20 bg-primary/5">
                    <CardContent className="p-5">
                        <h4 className="mb-4 font-semibold">Tips to Increase Sales</h4>
                        <ul className="space-y-3">
                            {optimizationTips.map((tip, index) => (
                                <li key={index} className="flex items-center gap-2 text-sm">
                                    <TrendingUp className="h-4 w-4 shrink-0 text-primary" />
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Payout Schedule</DocHeading>
                <DocParagraph>
                    Earnings are calculated and paid out on a regular schedule:
                </DocParagraph>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Card className="border">
                        <CardContent className="p-4 text-center">
                            <div className="mb-2 text-2xl font-bold text-primary">15th</div>
                            <p className="text-sm text-muted-foreground">
                                Payout processing day for previous month's earnings
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4 text-center">
                            <div className="mb-2 text-2xl font-bold text-primary">$50</div>
                            <p className="text-sm text-muted-foreground">
                                Minimum earnings threshold for payout
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Continue learning about selling on Dev Market:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/become-seller"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Becoming a Seller</h4>
                            <p className="text-sm text-muted-foreground">Start your journey</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/support"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Seller Support</h4>
                            <p className="text-sm text-muted-foreground">Get help with your account</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
