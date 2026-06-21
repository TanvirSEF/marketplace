import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    BookOpen,
    CheckCircle,
    Flag,
    Heart,
    HelpCircle,
    MessageCircle,
    Scale,
    Shield,
    Users,
    XCircle,
} from 'lucide-react';

interface GuidelinesProps {
    lastUpdated: string;
}

const sections = [
    {
        id: 'welcome',
        title: 'Welcome & Purpose',
        icon: Heart,
        content: `Welcome to the Dev Market community! Our marketplace thrives because of the talented creators, enthusiastic buyers, and supportive community members who make it their digital home.

These guidelines exist to ensure that Dev Market remains a safe, welcoming, and productive environment for everyone. Whether you're here to sell your creations, find the perfect tool for your project, or connect with fellow developers, these principles will help you get the most out of your experience.`,
    },
    {
        id: 'values',
        title: 'Our Core Values',
        icon: Users,
        content: `Our community is built on four fundamental values that guide everything we do:

**Respect**: Treat every member with courtesy and professionalism. Disagreements are natural, but they should always remain civil and constructive.

**Integrity**: Be honest in your dealings. Accurately represent your products, provide truthful reviews, and maintain transparency in all transactions.

**Quality**: Strive for excellence in everything you create and share. Our marketplace's reputation depends on the high standards we collectively maintain.

**Collaboration**: Support fellow community members. Share knowledge freely, offer constructive feedback, and celebrate each other's successes.`,
    },
    {
        id: 'content-standards',
        title: 'Content Standards',
        icon: BookOpen,
        content: `All content submitted to Dev Market must meet our quality and appropriateness standards:

**Product Listings**: Must include accurate descriptions, clear documentation, and functional demonstrations where applicable. Misleading claims or exaggerated features are prohibited.

**Reviews and Comments**: Should be honest, specific, and focused on the product or interaction. Generic spam, promotional content, or personal attacks are not allowed.

**Support Interactions**: Respond to customer inquiries professionally and within reasonable timeframes. Provide clear, helpful solutions to issues.

**Forum Posts**: Keep discussions on-topic, search before posting questions, and contribute meaningfully to conversations.`,
    },
    {
        id: 'prohibited',
        title: 'Prohibited Activities',
        icon: XCircle,
        content: `The following activities are strictly prohibited and may result in immediate account suspension:

**Intellectual Property Violations**: Selling products that infringe on copyrights, trademarks, or patents. This includes unauthorized reselling of others' work.

**Malicious Content**: Products containing malware, backdoors, spyware, or any code designed to harm users or their systems.

**Fraudulent Behavior**: Fake reviews, manipulated ratings, false advertising, or any attempt to deceive buyers or the platform.

**Harassment**: Targeted abuse, threats, doxxing, or any form of intimidation directed at community members.

**Spam**: Unsolicited promotional content, repetitive postings, or any activity that disrupts the community experience.

**Illegal Activities**: Any content or behavior that violates applicable laws or regulations.`,
    },
    {
        id: 'seller-guidelines',
        title: 'Seller Guidelines',
        icon: CheckCircle,
        content: `As a seller on Dev Market, you agree to uphold these standards:

**Product Quality**: All products must be thoroughly tested, well-documented, and free from critical bugs at the time of submission.

**Accurate Representation**: Product descriptions, screenshots, and demos must accurately reflect the actual product. No bait-and-switch tactics.

**Ongoing Support**: Provide reasonable support for your products, including updates for compatibility issues and bug fixes.

**Fair Pricing**: Price your products competitively and fairly. Avoid artificial inflation or predatory pricing.

**Timely Updates**: Keep your products updated to maintain compatibility with current technologies and platforms.

**Refund Policy**: Honor our refund policy and handle refund requests professionally.`,
    },
    {
        id: 'buyer-guidelines',
        title: 'Buyer Guidelines',
        icon: HelpCircle,
        content: `As a buyer, you play a crucial role in maintaining our community quality:

**Due Diligence**: Review product descriptions, demos, and documentation before purchasing. Ask pre-sale questions if anything is unclear.

**Honest Reviews**: Share your genuine experience with products. Constructive criticism helps sellers improve and helps other buyers make informed decisions.

**Respectful Communication**: Interact with sellers courteously. Allow reasonable time for support responses.

**Proper Use**: Use purchased products in accordance with their licensing terms. Respect intellectual property rights.

**Issue Reporting**: If you encounter problems, contact the seller first through proper support channels before escalating.`,
    },
    {
        id: 'review-policy',
        title: 'Review Policy',
        icon: MessageCircle,
        content: `Reviews are essential to our marketplace ecosystem. Please follow these guidelines:

**Verified Reviews Only**: Only review products you have actually purchased and used.

**Specific Feedback**: Provide detailed, constructive feedback that helps both the seller and future buyers.

**No Incentivized Reviews**: Do not offer or accept compensation in exchange for reviews.

**No Review Manipulation**: Sellers must not create fake reviews, coerce buyers for positive reviews, or attempt to remove legitimate negative feedback.

**Dispute Resolution**: If you have a negative experience, give the seller an opportunity to resolve the issue before leaving a negative review.`,
    },
    {
        id: 'enforcement',
        title: 'Enforcement & Reporting',
        icon: Shield,
        content: `We take guideline violations seriously. Our enforcement approach includes:

**Warning System**: Minor first-time violations typically result in warnings with guidance on proper behavior.

**Temporary Restrictions**: Repeated or moderate violations may result in temporary limitations on account features.

**Account Suspension**: Serious violations or persistent problematic behavior will result in permanent account suspension.

**Legal Action**: In cases of illegal activity or severe harm, we reserve the right to pursue legal remedies.

**Reporting**: If you encounter content or behavior that violates these guidelines, please report it immediately using the report button or contacting our support team.`,
    },
    {
        id: 'contact',
        title: 'Contact Moderators',
        icon: Flag,
        content: `Our moderation team is here to help maintain a positive community environment:

**Support Tickets**: For general inquiries and non-urgent issues, submit a support ticket through your account dashboard.

**Urgent Reports**: For time-sensitive violations or safety concerns, email moderation@devmarket.com

**Appeals**: If you believe an enforcement action was made in error, you may submit an appeal through our appeals process.

**Feedback**: We welcome suggestions for improving our community guidelines. Share your thoughts at feedback@devmarket.com

Response times vary based on inquiry volume, but we strive to address all reports within 24-48 hours.`,
    },
];

export default function GuidelinesPage({ lastUpdated }: GuidelinesProps) {
    return (
        <>
            <Head>
                <title>Community Guidelines - Dev Market</title>
                <meta
                    name="description"
                    content="Our community guidelines ensure Dev Market remains a safe, welcoming, and productive environment for all creators and customers."
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-16 md:py-24">
                <div className="relative z-10 container">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <Scale className="h-4 w-4" />
                            <span>Community Standards</span>
                        </div>
                        <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                            Community
                            <span className="block text-primary">
                                Guidelines
                            </span>
                        </h1>
                        <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg">
                            These guidelines help ensure Dev Market remains a
                            safe, welcoming, and productive environment for all
                            creators and customers.
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Last updated: {lastUpdated}
                        </p>
                    </div>
                </div>

                {/* Background decoration */}
                <div className="absolute inset-0 -z-10 opacity-20">
                    <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
                    <div className="absolute top-1/3 right-1/4 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
                </div>
            </section>

            {/* Table of Contents */}
            <section className="border-b py-8">
                <div className="container">
                    <div className="mx-auto max-w-4xl">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">
                                    Quick Navigation
                                </CardTitle>
                                <CardDescription>
                                    Jump to any section of the guidelines
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                    {sections.map((section) => (
                                        <a
                                            key={section.id}
                                            href={`#${section.id}`}
                                            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted"
                                        >
                                            <section.icon className="h-4 w-4 text-primary" />
                                            {section.title}
                                        </a>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            {/* Guidelines Content */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-4xl space-y-12">
                        {sections.map((section) => (
                            <div
                                key={section.id}
                                id={section.id}
                                className="scroll-mt-24"
                            >
                                <Card className="border-2">
                                    <CardHeader>
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                                                <section.icon className="h-6 w-6 text-primary" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-xl md:text-2xl">
                                                    {section.title}
                                                </CardTitle>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="prose prose-neutral max-w-none dark:prose-invert">
                                            {section.content
                                                .split('\n\n')
                                                .map((paragraph, idx) => {
                                                    if (
                                                        paragraph.startsWith(
                                                            '**',
                                                        ) &&
                                                        paragraph.includes(':')
                                                    ) {
                                                        const [title, ...rest] =
                                                            paragraph.split(':');
                                                        return (
                                                            <div
                                                                key={idx}
                                                                className="mb-4"
                                                            >
                                                                <h4 className="mb-2 mt-4 text-base font-semibold">
                                                                    {title.replace(
                                                                        /\*\*/g,
                                                                        '',
                                                                    )}
                                                                </h4>
                                                                <p>
                                                                    {rest.join(
                                                                        ':',
                                                                    )}
                                                                </p>
                                                            </div>
                                                        );
                                                    }
                                                    if (
                                                        paragraph.startsWith('-')
                                                    ) {
                                                        return (
                                                            <ul
                                                                key={idx}
                                                                className="mb-4 ml-6 list-disc"
                                                            >
                                                                {paragraph
                                                                    .split('\n')
                                                                    .map(
                                                                        (
                                                                            item,
                                                                            itemIdx,
                                                                        ) => (
                                                                            <li
                                                                                key={
                                                                                    itemIdx
                                                                                }
                                                                                className="mb-1"
                                                                            >
                                                                                {item.replace(
                                                                                    /^- /,
                                                                                    '',
                                                                                )}
                                                                            </li>
                                                                        ),
                                                                    )}
                                                            </ul>
                                                        );
                                                    }
                                                    return (
                                                        <p
                                                            key={idx}
                                                            className="mb-4 leading-relaxed"
                                                        >
                                                            {paragraph}
                                                        </p>
                                                    );
                                                })}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Important Notice */}
            <section className="border-t bg-muted/20 py-12">
                <div className="container">
                    <div className="mx-auto max-w-4xl">
                        <Card className="border-amber-500/20 bg-amber-50 dark:bg-amber-950/20">
                            <CardContent className="flex gap-4 p-6">
                                <AlertTriangle className="h-6 w-6 shrink-0 text-amber-600" />
                                <div>
                                    <h3 className="mb-2 font-semibold">
                                        Important Notice
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        These guidelines are subject to change.
                                        We will notify users of significant
                                        updates via email and platform
                                        announcements. Continued use of Dev Market
                                        Market after changes constitutes
                                        acceptance of the updated guidelines.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-t bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 py-16">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <h2 className="mb-4 text-2xl font-bold md:text-3xl">
                            Questions About Our Guidelines?
                        </h2>
                        <p className="mb-8 text-muted-foreground">
                            Our support team is here to help clarify any
                            questions you may have about our community
                            standards.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Button asChild>
                                <Link href="/support">Contact Support</Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href="/forum">
                                    Visit Community Forum
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
