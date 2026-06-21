/**
 * Making a Purchase Documentation
 * Complete guide to purchasing items on Dev Market
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocSteps, DocTable } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { ArrowRight, CreditCard, Shield, CheckCircle, Download, FileText } from 'lucide-react';

export default function PurchasePage() {
    const purchaseSteps = [
        {
            title: 'Select Your Product',
            description: 'Browse the marketplace and click on a product to view its details, features, and reviews.',
        },
        {
            title: 'Choose Your License',
            description: 'Select the license type that matches your intended use (Personal, Commercial, or Extended).',
        },
        {
            title: 'Add to Cart',
            description: 'Click "Add to Cart" to add the product to your shopping cart. You can add multiple items.',
        },
        {
            title: 'Review Your Order',
            description: 'Go to your cart, review your items, apply any discount codes, and proceed to checkout.',
        },
        {
            title: 'Complete Payment',
            description: 'Enter your payment details and complete the secure transaction.',
        },
        {
            title: 'Download Your Files',
            description: 'After successful payment, access your files instantly from your dashboard.',
        },
    ];

    const paymentMethods = [
        { name: 'Credit/Debit Card', description: 'Visa, Mastercard, American Express', icon: CreditCard },
        { name: 'PayPal', description: 'Pay with your PayPal account', icon: CreditCard },
        { name: 'Stripe', description: 'Secure payment processing', icon: Shield },
    ];

    const licenseComparison = [
        ['Feature', 'Personal', 'Commercial', 'Extended'],
        ['Single project', '✓', '✓', '✓'],
        ['Multiple projects', '✗', '✓', '✓'],
        ['Client work', '✗', '✓', '✓'],
        ['SaaS/Redistribution', '✗', '✗', '✓'],
        ['Support included', '6 months', '6 months', '12 months'],
    ];

    return (
        <DocLayout
            title="Making a Purchase"
            description="Complete guide to purchasing items securely on Dev Market."
            articleId="purchase"
            readTime="5 min"
            keywords="purchase, buy, checkout, payment, cart, Dev Market"
        >
            <DocSection>
                <DocParagraph>
                    Purchasing on Dev Market is fast, secure, and straightforward. This guide will walk you 
                    through the entire process from finding a product to downloading your files.
                </DocParagraph>

                <DocNote type="info">
                    You need to be logged in to make a purchase. If you don't have an account yet, 
                    see our <Link href="/docs/account" className="text-primary hover:underline">Creating Your Account</Link> guide.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Step-by-Step Purchase Process</DocHeading>
                <DocSteps steps={purchaseSteps} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Choosing the Right License</DocHeading>
                <DocParagraph>
                    Before adding a product to your cart, you'll need to select the appropriate license. 
                    Each license type has different usage rights:
                </DocParagraph>
                <DocTable headers={licenseComparison[0]} rows={licenseComparison.slice(1)} />
                <DocNote type="tip">
                    Not sure which license you need? Check our <Link href="/docs/licenses" className="text-primary hover:underline">License Types Explained</Link> page for detailed guidance.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Payment Methods</DocHeading>
                <DocParagraph>
                    We accept several secure payment methods:
                </DocParagraph>
                <div className="mb-6 grid gap-4 sm:grid-cols-3">
                    {paymentMethods.map((method, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="flex flex-col items-center p-4 text-center">
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                                    <method.icon className="h-6 w-6 text-primary" />
                                </div>
                                <h3 className="font-semibold">{method.name}</h3>
                                <p className="text-sm text-muted-foreground">{method.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <DocNote type="warning">
                    All payments are processed securely. We never store your full credit card details on our servers.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Using Discount Codes</DocHeading>
                <DocParagraph>
                    Have a discount code? Here's how to apply it:
                </DocParagraph>
                <DocList items={[
                    'Add items to your cart',
                    'Go to your cart or checkout page',
                    'Find the "Promo Code" or "Discount Code" field',
                    'Enter your code exactly as provided (codes are case-sensitive)',
                    'Click "Apply" to see your discount reflected in the total',
                ]} />
                <DocNote type="info">
                    Discount codes cannot be combined unless explicitly stated. Some codes may have expiration dates or product restrictions.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Order Confirmation</DocHeading>
                <DocParagraph>
                    After completing your purchase, you'll receive:
                </DocParagraph>
                <div className="space-y-3">
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-4">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <div>
                                <h4 className="font-semibold">Confirmation Email</h4>
                                <p className="text-sm text-muted-foreground">
                                    Sent to your registered email with order details and receipt
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-4">
                            <Download className="h-5 w-5 text-blue-500" />
                            <div>
                                <h4 className="font-semibold">Instant Access</h4>
                                <p className="text-sm text-muted-foreground">
                                    Download your files immediately from your dashboard
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-4">
                            <FileText className="h-5 w-5 text-purple-500" />
                            <div>
                                <h4 className="font-semibold">License Certificate</h4>
                                <p className="text-sm text-muted-foreground">
                                    Download your license certificate from the order details page
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Secure Checkout</DocHeading>
                <DocParagraph>
                    Your security is our priority. Our checkout process includes:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Shield className="h-5 w-5 text-primary" />
                            <span className="text-sm">SSL encryption for all transactions</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Shield className="h-5 w-5 text-primary" />
                            <span className="text-sm">PCI DSS compliant payment processing</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Shield className="h-5 w-5 text-primary" />
                            <span className="text-sm">Buyer protection guarantee</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Shield className="h-5 w-5 text-primary" />
                            <span className="text-sm">Secure file delivery system</span>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Troubleshooting</DocHeading>
                <div className="space-y-4">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Payment Declined?</h4>
                            <p className="text-sm text-muted-foreground">
                                Check that your card details are correct, ensure sufficient funds, 
                                and verify with your bank that international transactions are allowed.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Order Not Showing?</h4>
                            <p className="text-sm text-muted-foreground">
                                Refresh your dashboard or check your email for confirmation. 
                                If payment was successful but order is missing, contact support.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Need a Refund?</h4>
                            <p className="text-sm text-muted-foreground">
                                Review our <Link href="/refund-policy" className="text-primary hover:underline">refund policy</Link> and 
                                contact support within the eligible period if the product doesn't meet expectations.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    After making your purchase, learn how to access and use your files:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/download"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Downloading Your Items</h4>
                            <p className="text-sm text-muted-foreground">Access your purchased files</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/licenses"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">License Types Explained</h4>
                            <p className="text-sm text-muted-foreground">Understand usage rights</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
