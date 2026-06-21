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
    Cookie,
    Settings,
    BarChart3,
    Target,
    Globe,
    Clock,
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

interface CookiePolicyPageProps {
    lastUpdated: string;
    sections: Section[];
}

const sectionIcons: Record<string, React.ElementType> = {
    introduction: FileText,
    'what-are-cookies': Cookie,
    'types-of-cookies': Shield,
    'how-we-use-cookies': Settings,
    'third-party-cookies': Globe,
    'managing-cookies': Settings,
    'cookie-duration': Clock,
    updates: AlertTriangle,
    contact: Mail,
};

export default function CookiePolicyPage({
    lastUpdated,
    sections,
}: CookiePolicyPageProps) {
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
                <title>Cookie Policy - Dev Market</title>
                <meta
                    name="description"
                    content="Learn how Dev Market uses cookies and similar technologies. Understand your cookie preferences and how to manage them."
                />
                <meta
                    name="keywords"
                    content="cookie policy, cookies, tracking, analytics, privacy, Dev Market cookies, manage cookies"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <Cookie className="h-4 w-4" />
                            <span>Transparency in Every Bite</span>
                        </div>
                        <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            Cookie Policy
                        </h1>
                        <p className="mx-auto mb-4 max-w-xl text-muted-foreground">
                            At Dev Market, we believe in full transparency.
                            This Cookie Policy explains how we use cookies and
                            similar technologies to improve your browsing
                            experience.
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
                            Key Cookie Highlights
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">
                                        Essential Cookies
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Required for core platform functionality
                                        and security.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">Analytics</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Anonymous data to improve performance
                                        and UX.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <Settings className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">
                                        Your Control
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Manage or disable cookies through your
                                        browser.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                                <Shield className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                <div>
                                    <h3 className="font-medium">
                                        Transparency
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Clear details on every cookie we use.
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

                        {/* Cookie Policy Content */}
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

                        {/* Cookie Types Summary */}
                        <Card className="mt-12 border-2 border-primary/20 bg-primary/5">
                            <CardContent className="p-8">
                                <h3 className="mb-4 text-xl font-semibold">
                                    Cookie Types at a Glance
                                </h3>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Essential
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Required for login, security, and
                                            cart functionality.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Analytics
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Anonymous usage data to improve
                                            performance.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Functionality
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Remember preferences and
                                            personalized settings.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Marketing
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Relevant ads and campaign
                                            measurement.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Third-Party
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            From analytics, payment, and social
                                            partners.
                                        </p>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            Your Rights
                                        </Badge>
                                        <p className="text-sm text-muted-foreground">
                                            Manage or block cookies anytime via
                                            browser settings.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Contact Section */}
                        <Card className="mt-8 border-2">
                            <CardContent className="p-8 text-center">
                                <h3 className="mb-2 text-xl font-semibold">
                                    Questions About Our Cookies?
                                </h3>
                                <p className="mb-6 text-muted-foreground">
                                    Our team is here to help. Contact us for any
                                    cookie-related questions or to learn more
                                    about managing your preferences.
                                </p>
                                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                                    <Button asChild>
                                        <a
                                            href="mailto:privacy@devmarket.com"
                                            className="gap-2"
                                        >
                                            <Mail className="h-4 w-4" />
                                            Contact Us
                                        </a>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <a href="/privacy">
                                            View Privacy Policy
                                        </a>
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
