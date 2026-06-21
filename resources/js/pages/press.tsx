import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Head } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    Calendar,
    Download,
    FileText,
    Globe,
    Image,
    Mail,
    MapPin,
    Phone,
    Users,
    FolderArchive,
} from 'lucide-react';

interface PressRelease {
    id: number;
    title: string;
    date: string;
    excerpt: string;
    category: string;
    featured: boolean;
}

interface MediaAsset {
    type: string;
    name: string;
    description: string;
    formats: string[];
    downloadUrl: string;
}

interface CompanyFact {
    label: string;
    value: string;
}

interface MediaContact {
    name: string;
    email: string;
    phone: string;
}

interface PressPageProps {
    pressReleases: PressRelease[];
    mediaAssets: MediaAsset[];
    companyFacts: CompanyFact[];
    mediaContact: MediaContact;
}

const assetIcons: Record<string, React.ElementType> = {
    logo: Image,
    brand: FileText,
    images: Image,
    icons: Image,
};

export default function PressPage({
    pressReleases,
    mediaAssets,
    companyFacts,
    mediaContact,
}: PressPageProps) {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'Company News':
                return 'default';
            case 'Product News':
                return 'secondary';
            case 'Awards':
                return 'outline';
            default:
                return 'default';
        }
    };

    const featuredReleases = pressReleases.filter((r) => r.featured);
    const otherReleases = pressReleases.filter((r) => !r.featured);

    return (
        <>
            <Head>
                <title>Press & Media - Dev Market</title>
                <meta
                    name="description"
                    content="Dev Market press room - Find the latest news, press releases, media assets, and company information for journalists and media professionals."
                />
                <meta
                    name="keywords"
                    content="press, media, news, press releases, Dev Market news, media kit, brand assets"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-16 md:py-24">
                <div className="relative z-10 container">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <FileText className="h-4 w-4" />
                            <span>Press Room</span>
                        </div>
                        <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                            Press & Media
                            <span className="block text-primary">Resources</span>
                        </h1>
                        <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg">
                            Welcome to the Dev Market press room. Find the
                            latest news, download media assets, and get in
                            touch with our communications team.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Button size="lg" className="gap-2" asChild>
                                <a href="#releases">
                                    Latest News
                                    <ArrowRight className="h-4 w-4" />
                                </a>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <a href="#assets">Media Assets</a>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Background decoration */}
                <div className="absolute inset-0 -z-10 opacity-20">
                    <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
                    <div className="absolute top-1/3 right-1/4 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
                    <div className="absolute bottom-1/4 left-1/3 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
                </div>
            </section>

            {/* Company Facts Section */}
            <section className="border-b bg-muted/30 py-12">
                <div className="container">
                    <div className="mb-8 text-center">
                        <h2 className="text-lg font-semibold text-muted-foreground">
                            Company Overview
                        </h2>
                    </div>
                    <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-8">
                        {companyFacts.map((fact, index) => (
                            <div key={index} className="text-center">
                                <div className="mb-1 text-xl font-bold text-primary md:text-2xl">
                                    {fact.value}
                                </div>
                                <p className="text-xs text-muted-foreground md:text-sm">
                                    {fact.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Press Releases */}
            {featuredReleases.length > 0 && (
                <section className="border-b py-16 md:py-24">
                    <div className="container">
                        <div className="mb-12 text-center">
                            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                                Featured Stories
                            </h2>
                            <p className="mx-auto max-w-2xl text-muted-foreground">
                                Major announcements and milestones from Dev Market
                                Market.
                            </p>
                        </div>

                        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
                            {featuredReleases.map((release) => (
                                <Card
                                    key={release.id}
                                    className="group border-2 transition-all hover:border-primary/50 hover:shadow-lg"
                                >
                                    <CardContent className="p-6">
                                        <div className="mb-3 flex items-center gap-2">
                                            <Badge
                                                variant={getCategoryColor(
                                                    release.category
                                                )}
                                            >
                                                {release.category}
                                            </Badge>
                                            <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                                <Calendar className="h-3 w-3" />
                                                {formatDate(release.date)}
                                            </span>
                                        </div>
                                        <h3 className="mb-3 text-xl font-semibold">
                                            {release.title}
                                        </h3>
                                        <p className="mb-4 text-muted-foreground">
                                            {release.excerpt}
                                        </p>
                                        <Button variant="outline" asChild>
                                            <a
                                                href={`/press/${release.id}`}
                                                className="gap-2"
                                            >
                                                Read Full Story
                                                <ArrowRight className="h-4 w-4" />
                                            </a>
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* All Press Releases */}
            <section id="releases" className="border-b bg-muted/20 py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            All Press Releases
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            Stay up to date with the latest news and
                            announcements.
                        </p>
                    </div>

                    <div className="mx-auto max-w-4xl space-y-4">
                        {otherReleases.map((release) => (
                            <Card
                                key={release.id}
                                className="group transition-all hover:border-primary/50 hover:shadow-md"
                            >
                                <CardContent className="p-4 md:p-6">
                                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                        <div className="flex-1">
                                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                                <Badge
                                                    variant={getCategoryColor(
                                                        release.category
                                                    )}
                                                    className="text-xs"
                                                >
                                                    {release.category}
                                                </Badge>
                                                <span className="text-xs text-muted-foreground">
                                                    {formatDate(release.date)}
                                                </span>
                                            </div>
                                            <h3 className="font-semibold">
                                                {release.title}
                                            </h3>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {release.excerpt}
                                            </p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="shrink-0"
                                            asChild
                                        >
                                            <a
                                                href={`/press/${release.id}`}
                                                className="gap-1"
                                            >
                                                Read More
                                                <ArrowRight className="h-3 w-3" />
                                            </a>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Media Assets Section */}
            <section id="assets" className="border-b py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Media Assets
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            Download official logos, brand guidelines, and press
                            images.
                        </p>
                    </div>

                    <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
                        {mediaAssets.map((asset, index) => {
                            const Icon = assetIcons[asset.type] || FolderArchive;
                            return (
                                <Card
                                    key={index}
                                    className="group border-2 transition-all hover:border-primary/50 hover:shadow-lg"
                                >
                                    <CardContent className="p-6">
                                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                                            <Icon className="h-7 w-7 text-primary" />
                                        </div>
                                        <h3 className="mb-2 text-lg font-semibold">
                                            {asset.name}
                                        </h3>
                                        <p className="mb-4 text-sm text-muted-foreground">
                                            {asset.description}
                                        </p>
                                        <div className="mb-4 flex flex-wrap gap-2">
                                            {asset.formats.map((format) => (
                                                <Badge
                                                    key={format}
                                                    variant="outline"
                                                    className="text-xs"
                                                >
                                                    {format}
                                                </Badge>
                                            ))}
                                        </div>
                                        <Button className="w-full gap-2" asChild>
                                            <a
                                                href={asset.downloadUrl}
                                                download
                                            >
                                                <Download className="h-4 w-4" />
                                                Download
                                            </a>
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Media Contact Section */}
            <section className="border-b bg-muted/20 py-16 md:py-24">
                <div className="container">
                    <div className="mx-auto max-w-3xl">
                        <div className="text-center">
                            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                                Media Contact
                            </h2>
                            <p className="mx-auto mb-8 max-w-xl text-muted-foreground">
                                For press inquiries, interview requests, or
                                additional information, please contact our
                                communications team.
                            </p>
                        </div>

                        <Card className="border-2">
                            <CardContent className="p-8">
                                <div className="flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
                                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                                        <Building2 className="h-10 w-10 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="mb-2 text-xl font-semibold">
                                            {mediaContact.name}
                                        </h3>
                                        <div className="space-y-2">
                                            <a
                                                href={`mailto:${mediaContact.email}`}
                                                className="flex items-center justify-center gap-2 text-muted-foreground transition-colors hover:text-primary md:justify-start"
                                            >
                                                <Mail className="h-4 w-4" />
                                                {mediaContact.email}
                                            </a>
                                            <a
                                                href={`tel:${mediaContact.phone}`}
                                                className="flex items-center justify-center gap-2 text-muted-foreground transition-colors hover:text-primary md:justify-start"
                                            >
                                                <Phone className="h-4 w-4" />
                                                {mediaContact.phone}
                                            </a>
                                        </div>
                                    </div>
                                    <Button size="lg" asChild>
                                        <a
                                            href={`mailto:${mediaContact.email}`}
                                            className="gap-2"
                                        >
                                            <Mail className="h-4 w-4" />
                                            Contact Us
                                        </a>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            {/* Quick Facts Section */}
            <section className="py-16 md:py-24">
                <div className="container">
                    <div className="mx-auto max-w-4xl">
                        <h2 className="mb-8 text-center text-3xl font-bold md:text-4xl">
                            Quick Facts
                        </h2>
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <Calendar className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">Founded</h3>
                                    <p className="text-muted-foreground">
                                        2018 in San Francisco, California
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <MapPin className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">
                                        Headquarters
                                    </h3>
                                    <p className="text-muted-foreground">
                                        San Francisco, CA (Remote-First)
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <Globe className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">
                                        Global Presence
                                    </h3>
                                    <p className="text-muted-foreground">
                                        Serving customers in 180+ countries
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <Users className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">
                                        Team Size
                                    </h3>
                                    <p className="text-muted-foreground">
                                        50+ employees across 20+ countries
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
