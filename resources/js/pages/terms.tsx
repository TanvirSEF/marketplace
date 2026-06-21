import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Head } from '@inertiajs/react';
import { Calendar, FileText, ChevronRight, Mail, ArrowUp } from 'lucide-react';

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

interface TermsPageProps {
    lastUpdated: string;
    sections: Section[];
}

export default function TermsOfServicePage({
    lastUpdated,
    sections,
}: TermsPageProps) {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <>
            <Head>
                <title>Terms of Service - Dev Market</title>
                <meta
                    name="description"
                    content="Read the Terms of Service for Dev Market. Understand the terms and conditions governing your use of our digital marketplace platform."
                />
                <meta
                    name="keywords"
                    content="terms of service, terms and conditions, user agreement, Dev Market terms"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <FileText className="h-4 w-4" />
                            <span>Legal Document</span>
                        </div>
                        <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            Terms of Service
                        </h1>
                        <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
                            Please read these terms carefully before using our
                            platform. By using Dev Market, you agree to
                            these terms.
                        </p>
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>Last updated: {lastUpdated}</span>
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
                                            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                                        >
                                            <ChevronRight className="h-4 w-4 shrink-0 text-primary" />
                                            <span>{section.title}</span>
                                        </a>
                                    ))}
                                </nav>
                            </CardContent>
                        </Card>

                        {/* Terms Content */}
                        <div className="prose prose-neutral dark:prose-invert max-w-none">
                            {sections.map((section) => (
                                <article
                                    key={section.id}
                                    id={section.id}
                                    className="mb-10 scroll-mt-20"
                                >
                                    <h2 className="mb-4 text-xl font-bold md:text-2xl">
                                        {section.title}
                                    </h2>

                                    {section.content && (
                                        <p className="mb-4 leading-relaxed text-muted-foreground">
                                            {section.content}
                                        </p>
                                    )}

                                    {section.subsections && (
                                        <div className="ml-4 space-y-4 border-l-2 border-primary/20 pl-6">
                                            {section.subsections.map(
                                                (subsection, index) => (
                                                    <div key={index}>
                                                        <h3 className="mb-2 text-lg font-semibold">
                                                            {subsection.subtitle}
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

                        {/* Contact Section */}
                        <Card className="mt-12 border-2 bg-primary/5">
                            <CardContent className="p-8 text-center">
                                <h3 className="mb-2 text-xl font-semibold">
                                    Questions About Our Terms?
                                </h3>
                                <p className="mb-6 text-muted-foreground">
                                    If you have any questions about these Terms
                                    of Service, please contact our legal team.
                                </p>
                                <Button asChild>
                                    <a
                                        href="mailto:legal@devmarket.com"
                                        className="gap-2"
                                    >
                                        <Mail className="h-4 w-4" />
                                        Contact Legal Team
                                    </a>
                                </Button>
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
