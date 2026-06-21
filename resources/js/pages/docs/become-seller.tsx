/**
 * Becoming a Seller Documentation
 * Guide to starting your selling journey on Dev Market
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocSteps } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@inertiajs/react';
import { ArrowRight, DollarSign, TrendingUp, Users, Shield, BarChart, Wallet, CheckCircle } from 'lucide-react';

export default function BecomeSellerPage() {
    const sellerSteps = [
        {
            title: 'Create Your Account',
            description: 'Sign up for a free Dev Market account if you haven\'t already.',
        },
        {
            title: 'Apply for Seller Status',
            description: 'Navigate to your settings and submit a seller application with your portfolio and expertise details.',
        },
        {
            title: 'Complete Verification',
            description: 'Verify your identity and payment information for secure payouts.',
        },
        {
            title: 'Set Up Your Store',
            description: 'Customize your seller profile, add your branding, and configure payout preferences.',
        },
        {
            title: 'Submit Your First Product',
            description: 'Create and submit your first product following our guidelines.',
        },
        {
            title: 'Start Selling',
            description: 'Once approved, your product goes live and you can start earning!',
        },
    ];

    const benefits = [
        {
            icon: DollarSign,
            title: 'Competitive Earnings',
            description: 'Earn up to 80% of each sale with our author-friendly commission structure.',
        },
        {
            icon: TrendingUp,
            title: 'Global Reach',
            description: 'Access millions of potential customers worldwide through our marketplace.',
        },
        {
            icon: Users,
            title: 'Growing Community',
            description: 'Join 8,500+ successful sellers who trust Dev Market.',
        },
        {
            icon: Shield,
            title: 'Secure Platform',
            description: 'We handle payments, file delivery, and license management for you.',
        },
        {
            icon: BarChart,
            title: 'Analytics Dashboard',
            description: 'Track your sales, views, and earnings with detailed analytics.',
        },
        {
            icon: Wallet,
            title: 'Flexible Payouts',
            description: 'Choose from multiple payout methods with monthly withdrawals.',
        },
    ];

    const requirements = [
        'Valid email address and verified account',
        'Original products that you own the rights to',
        'Products that meet our quality standards',
        'Clear documentation for your products',
        'Responsive to customer support requests',
        'Compliance with our seller terms and conditions',
    ];

    return (
        <DocLayout
            title="Becoming a Seller"
            description="Everything you need to know to start selling your digital products on Dev Market."
            articleId="become-seller"
            readTime="8 min"
            keywords="become seller, sell products, seller account, author, Dev Market seller"
        >
            <DocSection>
                <DocParagraph>
                    Ready to turn your digital creations into income? Dev Market provides everything 
                    you need to build a successful digital product business. This guide covers the entire 
                    process from application to your first sale.
                </DocParagraph>

                <DocNote type="info">
                    Top sellers on Dev Market earn over $50,000 per month. Your success is our success — 
                    we only make money when you make money.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Why Sell on Dev Market?</DocHeading>
                <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {benefits.map((benefit, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="flex items-start gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <benefit.icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{benefit.title}</h3>
                                    <p className="text-sm text-muted-foreground">{benefit.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Getting Started</DocHeading>
                <DocSteps steps={sellerSteps} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Seller Requirements</DocHeading>
                <DocParagraph>
                    Before applying to become a seller, make sure you meet these requirements:
                </DocParagraph>
                <Card className="mb-6 border-2 border-primary/20 bg-primary/5">
                    <CardContent className="p-5">
                        <ul className="space-y-3">
                            {requirements.map((req, index) => (
                                <li key={index} className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 shrink-0 text-primary" />
                                    {req}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Commission Structure</DocHeading>
                <DocParagraph>
                    Dev Market offers a competitive commission structure that rewards successful sellers:
                </DocParagraph>
                <div className="mb-6 grid gap-4 sm:grid-cols-3">
                    <Card className="border-2">
                        <CardContent className="p-5 text-center">
                            <div className="mb-2 text-3xl font-bold text-primary">80%</div>
                            <h4 className="font-semibold">Base Rate</h4>
                            <p className="text-sm text-muted-foreground">New sellers start here</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="p-5 text-center">
                            <div className="mb-2 text-3xl font-bold text-primary">85%</div>
                            <h4 className="font-semibold">Power Seller</h4>
                            <p className="text-sm text-muted-foreground">$10K+ in sales</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="p-5 text-center">
                            <div className="mb-2 text-3xl font-bold text-primary">90%</div>
                            <h4 className="font-semibold">Elite Seller</h4>
                            <p className="text-sm text-muted-foreground">$50K+ in sales</p>
                        </CardContent>
                    </Card>
                </div>
                <DocNote type="tip">
                    Commission rates are calculated based on lifetime sales. Once you reach a tier, 
                    you keep that rate permanently!
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Payout Options</DocHeading>
                <DocParagraph>
                    We offer multiple payout methods to sellers worldwide:
                </DocParagraph>
                <div className="space-y-3">
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-4">
                            <div>
                                <h4 className="font-semibold">PayPal</h4>
                                <p className="text-sm text-muted-foreground">Receive payments directly to your PayPal account</p>
                            </div>
                            <Badge>Most Popular</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-4">
                            <div>
                                <h4 className="font-semibold">Bank Transfer</h4>
                                <p className="text-sm text-muted-foreground">Direct deposit to your bank account (SWIFT/IBAN)</p>
                            </div>
                            <Badge variant="secondary">Available</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-4">
                            <div>
                                <h4 className="font-semibold">Payoneer</h4>
                                <p className="text-sm text-muted-foreground">Global payouts via Payoneer</p>
                            </div>
                            <Badge variant="secondary">Available</Badge>
                        </CardContent>
                    </Card>
                </div>
                <DocNote type="info">
                    Minimum payout threshold is $50. Payouts are processed on the 15th of each month for the previous month's earnings.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Seller Responsibilities</DocHeading>
                <DocParagraph>
                    As a seller, you're expected to:
                </DocParagraph>
                <DocList items={[
                    'Provide quality products that meet our standards',
                    'Keep your products updated and compatible',
                    'Respond to customer questions within 48 hours',
                    'Fix bugs and issues in a timely manner',
                    'Maintain accurate product descriptions',
                    'Follow our content and licensing policies',
                ]} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Ready to start selling? Here are your next steps:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/submission"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Product Submission Guidelines</h4>
                            <p className="text-sm text-muted-foreground">Learn how to submit products</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/pricing"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Pricing Your Products</h4>
                            <p className="text-sm text-muted-foreground">Strategies for success</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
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
                        href="/settings/profile"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Apply Now</h4>
                            <p className="text-sm text-muted-foreground">Start your seller application</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
