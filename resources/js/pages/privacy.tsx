import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Head } from '@inertiajs/react';
import {
    Calendar,
    FileText,
    Mail,
    ArrowUp,
    Shield,
    Lock,
    Eye,
    Database,
    Globe,
    Users,
    AlertTriangle,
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

interface PrivacyPageProps {
    lastUpdated: string;
    sections: Section[];
}

const sectionIcons: Record<string, React.ElementType> = {
    introduction: FileText,
    'information-collected': Database,
    'use-of-information': Eye,
    'sharing-information': Users,
    'data-security': Lock,
    'data-retention': Database,
    'your-rights': Shield,
    'international-transfers': Globe,
    'children-privacy': Users,
    'third-party-links': Globe,
    'california-rights': Shield,
    'gdpr-rights': Shield,
    'policy-changes': AlertTriangle,
    contact: Mail,
};

export default function PrivacyPolicyPage({
    lastUpdated,
    sections,
}: PrivacyPageProps) {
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
                <title>Privacy Policy - Dev Market</title>
                <meta
                    name="description"
                    content="Learn how Dev Market collects, uses, and protects your personal information. Read our Privacy Policy to understand your privacy rights."
                />
                <meta
                    name="keywords"
                    content="privacy policy, data protection, personal information, GDPR, CCPA, Dev Market privacy"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <Shield className="h-4 w-4" />
                            <span>Your Privacy Matters</span>
                        </div>
                        <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            Privacy Policy
                        </h1>
                        <p className="mx-auto mb-4 max-w-xl text-muted-foreground">
                            At Dev Market, we take your privacy seriously. We
                            are committed to protecting your personal data and
                            being fully transparent about how it is used.
                        </p>
                        <p className="mx-auto mb-6 max-w-xl text-sm font-medium text-amber-600 dark:text-amber-400">
                            Dev Market is an independent platform and is not
                            affiliated with, endorsed by, or connected to Dev Market
                            Exchange or any related entity.
                        </p>
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>Last updated: {lastUpdated}</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Key Highlights */}
            <section className="border-b bg-muted/30 py-8">
                <div className="container">
                    <div className="mx-auto max-w-4xl">
                        <h2 className="mb-6 text-center text-lg font-semibold">
                            Key Privacy Highlights
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">
                                        Data Encryption
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        All data is encrypted in transit and at
                                        rest.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <Eye className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">
                                        Transparency
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Clear information about data practices.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <Shield className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">Your Rights</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Access, delete, or export your data.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <Users className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">No Selling</h3>
                                    <p className="text-sm text-muted-foreground">
                                        We never sell your personal data.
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

                        {/* Privacy Content */}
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

                        {/* Your Rights Summary */}
                        <Card className="mt-12 border-2 border-primary/20 bg-primary/5">
                            <CardContent className="p-8">
                                <h3 className="mb-4 text-xl font-semibold">
                                    Summary of Your Rights
                                </h3>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Access
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Request a copy of your personal
                                            information.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Correction
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Update or correct your data at any
                                            time.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Deletion
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Request deletion of your personal
                                            data.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Opt-Out
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Unsubscribe from marketing
                                            communications.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Portability
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Export your data in a portable
                                            format.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Object
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Object to certain processing
                                            activities.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Contact Section */}
                        <Card className="mt-8 border-2">
                            <CardContent className="p-8 text-center">
                                <h3 className="mb-2 text-xl font-semibold">
                                    Questions About Your Privacy?
                                </h3>
                                <p className="mb-6 text-muted-foreground">
                                    Our privacy team is here to help. Contact us
                                    for any privacy-related questions or
                                    requests.
                                </p>
                                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                                    <Button asChild>
                                        <a
                                            href="mailto:privacy@devmarket.com"
                                            className="gap-2"
                                        >
                                            <Mail className="h-4 w-4" />
                                            Contact Privacy Team
                                        </a>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <a href="/terms">View Terms of Service</a>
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
