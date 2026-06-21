import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Head, Link } from '@inertiajs/react';
import {
    Calendar,
    FileText,
    Mail,
    ArrowUp,
    Shield,
    Clock,
    AlertTriangle,
    CheckCircle,
    XCircle,
    RefreshCw,
    DollarSign,
    HelpCircle,
} from 'lucide-react';

interface Subsection {
    subtitle: string;
    content: string;
}

interface Section {
    id: string;
    title: string;
    content?: string;
    subsections?: Subsection[];
}

interface RefundPolicyPageProps {
    lastUpdated: string;
    sections: Section[];
}

const sectionIcons: Record<string, React.ElementType> = {
    overview: FileText,
    eligibility: CheckCircle,
    'non-refundable': XCircle,
    process: RefreshCw,
    timelines: Clock,
    'digital-products': FileText,
    subscriptions: DollarSign,
    'seller-refunds': DollarSign,
    exceptions: AlertTriangle,
    'chargebacks': Shield,
    contact: Mail,
};

export default function RefundPolicyPage({
    lastUpdated,
    sections,
}: RefundPolicyPageProps) {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const getSectionIcon = (sectionId: string) => {
        const Icon = sectionIcons[sectionId] || FileText;
        return <Icon className="h-5 w-5 text-primary" />;
    };

    return (
        <>
            <Head>
                <title>Refund Policy - Dev Market</title>
                <meta
                    name="description"
                    content="Learn about Dev Market's refund policy. Understand our refund eligibility, process, and timelines for digital products."
                />
                <meta
                    name="keywords"
                    content="refund policy, money back, returns, Dev Market refunds"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <RefreshCw className="h-4 w-4" />
                            <span>Fair Refund Policy</span>
                        </div>
                        <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            Refund Policy
                        </h1>
                        <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
                            We want you to be completely satisfied with your purchase.
                            Learn about our refund eligibility and process.
                        </p>
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>Last updated: {lastUpdated}</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Summary */}
            <section className="border-b bg-muted/30 py-8">
                <div className="container">
                    <div className="mx-auto max-w-4xl">
                        <h2 className="mb-6 text-center text-lg font-semibold">
                            Refund Summary at a Glance
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                                <div>
                                    <h3 className="font-medium">30-Day Window</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Request refunds within 30 days of purchase.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <RefreshCw className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">Easy Process</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Simple refund request through your account.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <DollarSign className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">Full Refunds</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Eligible items receive full purchase price.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">5-10 Days</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Refunds processed within 5-10 business days.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-4xl">
                        {/* Table of Contents */}
                        <Card className="mb-12 border-2 bg-muted/30">
                            <CardContent className="p-6">
                                <h2 className="mb-4 text-lg font-semibold">
                                    Table of Contents
                                </h2>
                                <nav className="grid gap-2 sm:grid-cols-2">
                                    {sections.map((section) => (
                                        <a
                                            key={section.id}
                                            href={`#${section.id}`}
                                            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                                        >
                                            {getSectionIcon(section.id)}
                                            <span>{section.title}</span>
                                        </a>
                                    ))}
                                </nav>
                            </CardContent>
                        </Card>

                        {/* Refund Policy Content */}
                        <div className="prose prose-neutral dark:prose-invert max-w-none">
                            {sections.map((section) => (
                                <article
                                    key={section.id}
                                    id={section.id}
                                    className="mb-10 scroll-mt-20"
                                >
                                    <div className="mb-4 flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                            {getSectionIcon(section.id)}
                                        </div>
                                        <h2 className="text-xl font-bold md:text-2xl">
                                            {section.title}
                                        </h2>
                                    </div>

                                    {section.content && (
                                        <p className="mb-4 leading-relaxed text-muted-foreground">
                                            {section.content}
                                        </p>
                                    )}

                                    {section.subsections && (
                                        <div className="ml-4 space-y-4 border-l-2 border-primary/20 pl-6">
                                            {section.subsections.map(
                                                (subsection, subIndex) => (
                                                    <div key={subIndex}>
                                                        <h3 className="mb-2 text-lg font-semibold">
                                                            {
                                                                subsection.subtitle
                                                            }
                                                        </h3>
                                                        <p className="leading-relaxed text-muted-foreground">
                                                            {
                                                                subsection.content
                                                            }
                                                        </p>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    )}
                                </article>
                            ))}
                        </div>

                        {/* Important Notice */}
                        <Card className="mt-12 border-2 border-yellow-500/20 bg-yellow-500/5">
                            <CardContent className="p-8">
                                <div className="flex items-start gap-4">
                                    <AlertTriangle className="mt-1 h-6 w-6 shrink-0 text-yellow-600" />
                                    <div>
                                        <h3 className="mb-2 text-lg font-semibold">
                                            Important Notice
                                        </h3>
                                        <p className="text-muted-foreground">
                                            This refund policy applies to purchases made
                                            directly through Dev Market. For purchases
                                            made through third-party platforms or
                                            resellers, please refer to their respective
                                            refund policies. We reserve the right to
                                            update this policy at any time. Continued use
                                            of our platform constitutes acceptance of any
                                            changes.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Contact Section */}
                        <Card className="mt-8 border-2">
                            <CardContent className="p-8 text-center">
                                <h3 className="mb-2 text-xl font-semibold">
                                    Questions About Refunds?
                                </h3>
                                <p className="mb-6 text-muted-foreground">
                                    Our support team can help you with refund-related
                                    questions. Contact us for personalized assistance.
                                </p>
                                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                                    <Button asChild>
                                        <Link
                                            href="/support"
                                            className="gap-2"
                                        >
                                            <Mail className="h-4 w-4" />
                                            Contact Support
                                        </Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href="/faqs" className="gap-2">
                                            <HelpCircle className="h-4 w-4" />
                                            View FAQs
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Back to Top */}
                        <div className="mt-8 text-center">
                            <Button
                                variant="ghost"
                                onClick={scrollToTop}
                                className="gap-2"
                            >
                                <ArrowUp className="h-4 w-4" />
                                Back to Top
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
