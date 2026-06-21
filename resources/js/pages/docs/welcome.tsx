/**
 * Welcome to Dev Market Documentation
 * Introduction page for the marketplace
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocSteps } from '@/components/docs/doc-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { ArrowRight, Globe, Shield, Zap, Users } from 'lucide-react';

export default function WelcomePage() {
    const features = [
        {
            icon: Globe,
            title: 'Global Marketplace',
            description: 'Access thousands of digital products from creators worldwide.',
        },
        {
            icon: Shield,
            title: 'Secure Transactions',
            description: 'All purchases are protected with our buyer protection guarantee.',
        },
        {
            icon: Zap,
            title: 'Instant Downloads',
            description: 'Get immediate access to your purchased products.',
        },
        {
            icon: Users,
            title: 'Trusted Community',
            description: 'Join over 8,500+ creators and millions of buyers.',
        },
    ];

    const gettingStartedSteps = [
        {
            title: 'Create Your Free Account',
            description: 'Sign up in seconds using your email or social accounts. No credit card required to browse.',
        },
        {
            title: 'Explore the Marketplace',
            description: 'Browse through thousands of digital products including scripts, plugins, themes, and more.',
        },
        {
            title: 'Make Your First Purchase',
            description: 'Find the perfect product, choose your license, and complete your secure purchase.',
        },
        {
            title: 'Download & Use',
            description: 'Access your files instantly from your dashboard and start using them in your projects.',
        },
    ];

    return (
        <DocLayout
            title="Welcome to Dev Market"
            description="Discover the world's largest marketplace for digital products. Learn how to buy, sell, and create with Dev Market."
            articleId="welcome"
            readTime="3 min"
            keywords="Dev Market, digital marketplace, buy scripts, sell plugins, digital products"
        >
            <DocSection>
                <DocParagraph>
                    Welcome to <strong>Dev Market</strong> — the world's premier marketplace for digital products. 
                    Whether you're a developer looking for the perfect script, a designer seeking premium assets, 
                    or a creator ready to sell your digital products, Dev Market provides the platform you need to succeed.
                </DocParagraph>

                <DocNote type="info">
                    Dev Market has facilitated over $1.2 billion in community earnings and served millions of customers worldwide.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What is Dev Market?</DocHeading>
                <DocParagraph>
                    Dev Market is a comprehensive digital marketplace that connects creators with buyers around the globe. 
                    Our platform hosts a vast collection of digital products including:
                </DocParagraph>
                <DocList items={[
                    'PHP Scripts & Code Libraries',
                    'WordPress Plugins & Themes',
                    'JavaScript & React Components',
                    'Mobile App Templates',
                    'Graphics & Design Assets',
                    'eBooks & Documentation',
                    'API Integrations & Webhooks',
                    'And much more...',
                ]} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Why Choose Dev Market?</DocHeading>
                <div className="mb-8 grid gap-4 sm:grid-cols-2">
                    {features.map((feature, index) => (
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
                <DocHeading level={2}>Getting Started</DocHeading>
                <DocParagraph>
                    Ready to dive in? Here's how to get started with Dev Market:
                </DocParagraph>
                <DocSteps steps={gettingStartedSteps} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>For Buyers</DocHeading>
                <DocParagraph>
                    As a buyer on Dev Market, you have access to a curated selection of high-quality digital products. 
                    Every product goes through our review process to ensure quality and security.
                </DocParagraph>
                <DocList items={[
                    'Browse products by category, popularity, or search',
                    'Read detailed product descriptions and reviews',
                    'Preview products before purchasing',
                    'Choose from multiple license options',
                    'Get instant downloads after purchase',
                    'Access your purchase history anytime',
                    'Contact sellers directly for support',
                ]} />
                <div className="mt-4">
                    <Button asChild>
                        <Link href="/docs/browse">
                            Learn How to Browse Products
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>For Sellers</DocHeading>
                <DocParagraph>
                    Dev Market provides everything you need to build a successful digital product business. 
                    Join thousands of creators who earn income selling their products on our platform.
                </DocParagraph>
                <DocList items={[
                    'Reach millions of potential customers',
                    'Set your own prices and license terms',
                    'Detailed analytics and sales reporting',
                    'Secure file hosting and delivery',
                    'Flexible payout options',
                    'Marketing tools and promotions',
                ]} />
                <DocNote type="tip">
                    Top sellers on Dev Market earn over $50,000 per month. Your success is our success!
                </DocNote>
                <div className="mt-4">
                    <Button asChild>
                        <Link href="/docs/become-seller">
                            Start Selling Today
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Platform Statistics</DocHeading>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-2">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-primary">$1.2B+</div>
                            <p className="text-sm text-muted-foreground">Community Earnings</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-primary">78M+</div>
                            <p className="text-sm text-muted-foreground">Items Sold</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-primary">15,000+</div>
                            <p className="text-sm text-muted-foreground">Products</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-primary">8,500+</div>
                            <p className="text-sm text-muted-foreground">Creators</p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Now that you understand what Dev Market offers, here are some recommended next steps:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/account"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Create Your Account</h4>
                            <p className="text-sm text-muted-foreground">Set up your profile in minutes</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/navigation"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Navigate the Marketplace</h4>
                            <p className="text-sm text-muted-foreground">Learn how to find products</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/product-types"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Explore Product Types</h4>
                            <p className="text-sm text-muted-foreground">Discover what's available</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/purchase"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Make a Purchase</h4>
                            <p className="text-sm text-muted-foreground">Complete your first order</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Need Help?</DocHeading>
                <DocParagraph>
                    If you have any questions or need assistance, our support team is here to help:
                </DocParagraph>
                <div className="flex flex-wrap gap-3">
                    <Button variant="outline" asChild>
                        <Link href="/help">Visit Help Center</Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/faqs">Read FAQs</Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/support">Contact Support</Link>
                    </Button>
                </div>
            </DocSection>
        </DocLayout>
    );
}
