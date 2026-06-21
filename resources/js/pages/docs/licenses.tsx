/**
 * License Types Explained Documentation
 * Comprehensive guide to understanding license options
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocNote, DocTable } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@inertiajs/react';
import { ArrowRight, User, Building, Globe, Shield, CheckCircle, XCircle, HelpCircle } from 'lucide-react';

export default function LicensesPage() {
    const licenseTypes = [
        {
            icon: User,
            title: 'Personal License',
            description: 'For individual use in personal projects',
            price: 'Starting price',
            color: 'text-blue-500',
        },
        {
            icon: Building,
            title: 'Commercial License',
            description: 'For commercial projects and client work',
            price: '2x base price',
            color: 'text-green-500',
        },
        {
            icon: Globe,
            title: 'Extended License',
            description: 'For SaaS products and redistribution',
            price: '5x base price',
            color: 'text-purple-500',
        },
    ];

    const personalUseCases = [
        'Personal websites and blogs',
        'Non-profit projects',
        'Learning and educational purposes',
        'Personal portfolio sites',
        'Hobby projects',
    ];

    const commercialUseCases = [
        'Client websites and applications',
        'Business websites',
        'Commercial web applications',
        'Freelance projects',
        'Agency work',
    ];

    const extendedUseCases = [
        'SaaS (Software as a Service) products',
        'Products for resale',
        'Templates for sale',
        'White-label solutions',
        'Subscription-based services',
    ];

    const licenseComparison = [
        ['Usage', 'Personal', 'Commercial', 'Extended'],
        ['Single end product', '✓', '✓', '✓'],
        ['Multiple end products', '✗', '✓', '✓'],
        ['Personal use', '✓', '✓', '✓'],
        ['Client projects', '✗', '✓', '✓'],
        ['Commercial use', '✗', '✓', '✓'],
        ['SaaS / Subscription', '✗', '✗', '✓'],
        ['Redistribution', '✗', '✗', '✓'],
        ['Resale as template', '✗', '✗', '✓'],
        ['Source code modification', '✓', '✓', '✓'],
        ['Removal of copyright', '✗', '✗', 'Additional fee'],
        ['Support period', '6 months', '6 months', '12 months'],
        ['Updates', 'Included', 'Included', 'Included'],
    ];

    return (
        <DocLayout
            title="License Types Explained"
            description="Understand the different license options and what they mean for your projects."
            articleId="licenses"
            readTime="7 min"
            keywords="licenses, personal license, commercial license, extended license, usage rights, Dev Market"
        >
            <DocSection>
                <DocParagraph>
                    When purchasing products on Dev Market, you'll need to choose the appropriate license 
                    based on how you plan to use the product. This guide explains each license type in detail 
                    to help you make the right choice.
                </DocParagraph>

                <DocNote type="warning">
                    Using a product outside the scope of your purchased license is a violation of our terms. 
                    Make sure to choose the correct license for your intended use.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>License Types Overview</DocHeading>
                <div className="mb-6 grid gap-4 sm:grid-cols-3">
                    {licenseTypes.map((license, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="p-5 text-center">
                                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                                    <license.icon className={`h-7 w-7 ${license.color}`} />
                                </div>
                                <h3 className="mb-1 text-lg font-semibold">{license.title}</h3>
                                <p className="mb-2 text-sm text-muted-foreground">{license.description}</p>
                                <Badge variant="secondary">{license.price}</Badge>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Personal License</DocHeading>
                <DocParagraph>
                    The Personal License is the most affordable option and is designed for individual, 
                    non-commercial use. This license is perfect for hobbyists, students, and personal projects.
                </DocParagraph>
                
                <div className="mb-6 grid gap-4 md:grid-cols-2">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-semibold">
                                <CheckCircle className="h-5 w-5 text-green-500" />
                                Allowed Uses
                            </h4>
                            <ul className="space-y-2">
                                {personalUseCases.map((use, i) => (
                                    <li key={i} className="flex items-center gap-2 text-sm">
                                        <CheckCircle className="h-3 w-3 text-green-500" />
                                        {use}
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-semibold">
                                <XCircle className="h-5 w-5 text-red-500" />
                                Not Allowed
                            </h4>
                            <ul className="space-y-2">
                                <li className="flex items-center gap-2 text-sm">
                                    <XCircle className="h-3 w-3 text-red-500" />
                                    Client or commercial projects
                                </li>
                                <li className="flex items-center gap-2 text-sm">
                                    <XCircle className="h-3 w-3 text-red-500" />
                                    Reselling or redistribution
                                </li>
                                <li className="flex items-center gap-2 text-sm">
                                    <XCircle className="h-3 w-3 text-red-500" />
                                    SaaS or subscription products
                                </li>
                                <li className="flex items-center gap-2 text-sm">
                                    <XCircle className="h-3 w-3 text-red-500" />
                                    Multiple end products
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Commercial License</DocHeading>
                <DocParagraph>
                    The Commercial License is designed for freelancers, agencies, and businesses. 
                    It allows you to use the product in commercial projects and client work.
                </DocParagraph>
                
                <div className="mb-6 grid gap-4 md:grid-cols-2">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-semibold">
                                <CheckCircle className="h-5 w-5 text-green-500" />
                                Allowed Uses
                            </h4>
                            <ul className="space-y-2">
                                {commercialUseCases.map((use, i) => (
                                    <li key={i} className="flex items-center gap-2 text-sm">
                                        <CheckCircle className="h-3 w-3 text-green-500" />
                                        {use}
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-semibold">
                                <XCircle className="h-5 w-5 text-red-500" />
                                Not Allowed
                            </h4>
                            <ul className="space-y-2">
                                <li className="flex items-center gap-2 text-sm">
                                    <XCircle className="h-3 w-3 text-red-500" />
                                    SaaS or subscription products
                                </li>
                                <li className="flex items-center gap-2 text-sm">
                                    <XCircle className="h-3 w-3 text-red-500" />
                                    Reselling as template
                                </li>
                                <li className="flex items-center gap-2 text-sm">
                                    <XCircle className="h-3 w-3 text-red-500" />
                                    Redistribution of source code
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Extended License</DocHeading>
                <DocParagraph>
                    The Extended License is for businesses that want to use the product in SaaS applications, 
                    create products for resale, or redistribute the product as part of their offering.
                </DocParagraph>
                
                <div className="mb-6 grid gap-4 md:grid-cols-2">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-semibold">
                                <CheckCircle className="h-5 w-5 text-green-500" />
                                Allowed Uses
                            </h4>
                            <ul className="space-y-2">
                                {extendedUseCases.map((use, i) => (
                                    <li key={i} className="flex items-center gap-2 text-sm">
                                        <CheckCircle className="h-3 w-3 text-green-500" />
                                        {use}
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-semibold">
                                <Shield className="h-5 w-5 text-primary" />
                                Additional Benefits
                            </h4>
                            <ul className="space-y-2">
                                <li className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                    12 months support included
                                </li>
                                <li className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                    Priority support queue
                                </li>
                                <li className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                    All future updates included
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Complete License Comparison</DocHeading>
                <DocTable headers={licenseComparison[0]} rows={licenseComparison.slice(1)} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Common Questions</DocHeading>
                <div className="space-y-4">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 flex items-center gap-2 font-semibold">
                                <HelpCircle className="h-5 w-5 text-primary" />
                                Can I upgrade my license later?
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                Yes! You can upgrade your license by paying the price difference. 
                                Contact support within 30 days of purchase to upgrade.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 flex items-center gap-2 font-semibold">
                                <HelpCircle className="h-5 w-5 text-primary" />
                                Do I need a separate license for each client?
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                With a Commercial or Extended license, you can use the product for multiple clients. 
                                Each client project counts as one "end product."
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 flex items-center gap-2 font-semibold">
                                <HelpCircle className="h-5 w-5 text-primary" />
                                What happens when support expires?
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                You can continue using the product, but won't receive updates or support. 
                                You can extend support at a reduced rate.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 flex items-center gap-2 font-semibold">
                                <HelpCircle className="h-5 w-5 text-primary" />
                                Can I modify the product?
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                Yes, all licenses allow you to modify the source code for your own use. 
                                You cannot redistribute modified versions without an Extended license.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Need Help Choosing?</DocHeading>
                <DocParagraph>
                    If you're still unsure which license is right for your project, our support team can help:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/support"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Contact Support</h4>
                            <p className="text-sm text-muted-foreground">Get personalized help</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/faqs"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">View FAQs</h4>
                            <p className="text-sm text-muted-foreground">More common questions</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
