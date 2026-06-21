import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    Code2,
    Eye,
    Globe,
    Heart,
    Lightbulb,
    Rocket,
    Shield,
    Target,
    Users,
    Zap,
} from 'lucide-react';

interface AboutPageProps {
    stats?: {
        products: number;
        creators: number;
        customers: number;
        countries: number;
        totalEarnings: string;
        itemsSold: number;
    };
}

export default function AboutPage({ stats }: AboutPageProps) {
    // Default stats if not provided from backend
    const displayStats = stats || {
        products: 15000,
        creators: 8500,
        customers: 500000,
        countries: 180,
        totalEarnings: '$1,238,770,133',
        itemsSold: 78304239,
    };

    const values = [
        {
            icon: Lightbulb,
            title: 'Innovation',
            description:
                'We constantly push boundaries to provide cutting-edge solutions for developers and creators worldwide.',
        },
        {
            icon: Shield,
            title: 'Quality',
            description:
                'Every product undergoes rigorous review to ensure it meets our high standards of excellence.',
        },
        {
            icon: Users,
            title: 'Community',
            description:
                "We foster a vibrant community where creators and customers support each other's success.",
        },
        {
            icon: Heart,
            title: 'Trust',
            description:
                'Building lasting relationships through transparency, security, and reliable service.',
        },
    ];

    const milestones = [
        {
            year: '2018',
            title: 'The Beginning',
            description:
                'Dev Market was founded with a vision to create the ultimate marketplace for digital products.',
        },
        {
            year: '2019',
            title: 'Rapid Growth',
            description:
                'Reached 1,000 creators and 10,000 products. Launched our affiliate program.',
        },
        {
            year: '2020',
            title: 'Global Expansion',
            description:
                'Expanded to 100+ countries. Introduced multi-currency support and enhanced seller tools.',
        },
        {
            year: '2021',
            title: 'Community Focus',
            description:
                'Launched community forums, tutorials, and seller academy to support our growing ecosystem.',
        },
        {
            year: '2022',
            title: 'Innovation Hub',
            description:
                'Introduced AI-powered search, advanced analytics, and new product categories.',
        },
        {
            year: '2023',
            title: 'Industry Leader',
            description:
                'Became the #1 marketplace for code scripts with 8,500+ creators and 15,000+ products.',
        },
        {
            year: '2024',
            title: 'The Future',
            description:
                'Continuing to innovate with new features, better tools, and an expanded global reach.',
        },
    ];

    const team = [
        {
            name: 'Sarah Chen',
            role: 'CEO & Co-Founder',
            description:
                'Former Google engineer with 15+ years in tech leadership.',
            image: '/images/team/sarah.jpg',
        },
        {
            name: 'Marcus Rodriguez',
            role: 'CTO & Co-Founder',
            description:
                'Full-stack developer passionate about building scalable platforms.',
            image: '/images/team/marcus.jpg',
        },
        {
            name: 'Emily Watson',
            role: 'Head of Community',
            description:
                'Community builder dedicated to creator success and engagement.',
            image: '/images/team/emily.jpg',
        },
        {
            name: 'David Kim',
            role: 'Head of Product',
            description:
                'Product visionary focused on delivering exceptional user experiences.',
            image: '/images/team/david.jpg',
        },
    ];

    return (
        <>
            <Head>
                <title>About Us - Dev Market</title>
                <meta
                    name="description"
                    content="Learn about Dev Market - the world's largest marketplace for code scripts, plugins, and digital assets. Discover our mission, values, and the team behind the platform."
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-16 md:py-24">
                <div className="relative z-10 container">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <Globe className="h-4 w-4" />
                            <span>Trusted by 500,000+ customers worldwide</span>
                        </div>
                        <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                            Empowering creators to
                            <span className="block text-primary">
                                build the future
                            </span>
                        </h1>
                        <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg">
                            Dev Market is the world's leading marketplace for
                            code scripts, plugins, and digital assets. We
                            connect talented creators with millions of
                            developers and businesses worldwide.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Button size="lg" className="gap-2" asChild>
                                <Link href="/products">
                                    Explore Products
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link href="/become-seller">
                                    Become a Seller
                                </Link>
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

            {/* Stats Section */}
            <section className="border-b bg-muted/30 py-12">
                <div className="container">
                    <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-6">
                        <div className="text-center">
                            <div className="mb-2 text-3xl font-bold text-primary md:text-4xl">
                                {displayStats.products.toLocaleString()}+
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Products
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 text-3xl font-bold text-primary md:text-4xl">
                                {displayStats.creators.toLocaleString()}+
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Creators
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 text-3xl font-bold text-primary md:text-4xl">
                                {(displayStats.customers / 1000).toFixed(0)}K+
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Customers
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 text-3xl font-bold text-primary md:text-4xl">
                                {displayStats.countries}+
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Countries
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 text-3xl font-bold text-primary md:text-4xl">
                                {displayStats.totalEarnings}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Creator Earnings
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 text-3xl font-bold text-primary md:text-4xl">
                                {(displayStats.itemsSold / 1000000).toFixed(0)}
                                M+
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Items Sold
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission & Vision Section */}
            <section className="border-b py-16 md:py-24">
                <div className="container">
                    <div className="mx-auto max-w-6xl">
                        <div className="grid gap-12 md:grid-cols-2">
                            {/* Mission */}
                            <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                                <CardContent className="p-8">
                                    <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                                        <Target className="h-7 w-7 text-primary" />
                                    </div>
                                    <h2 className="mb-4 text-2xl font-bold md:text-3xl">
                                        Our Mission
                                    </h2>
                                    <p className="text-muted-foreground">
                                        To empower creators worldwide by
                                        providing the best platform to showcase
                                        and sell their digital products. We
                                        believe in fair compensation, quality
                                        assurance, and building lasting
                                        relationships between creators and
                                        customers.
                                    </p>
                                </CardContent>
                            </Card>

                            {/* Vision */}
                            <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                                <CardContent className="p-8">
                                    <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                                        <Eye className="h-7 w-7 text-primary" />
                                    </div>
                                    <h2 className="mb-4 text-2xl font-bold md:text-3xl">
                                        Our Vision
                                    </h2>
                                    <p className="text-muted-foreground">
                                        To become the world's most trusted and
                                        comprehensive marketplace for digital
                                        products, where every developer can find
                                        the perfect solution and every creator
                                        can build a sustainable business doing
                                        what they love.
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values Section */}
            <section className="border-b bg-muted/20 py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Our Core Values
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            These principles guide everything we do, from
                            product decisions to community interactions.
                        </p>
                    </div>

                    <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {values.map((value, index) => (
                            <Card
                                key={index}
                                className="group border-2 transition-all hover:border-primary/50 hover:shadow-lg"
                            >
                                <CardContent className="p-6 text-center">
                                    <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 transition-transform group-hover:scale-110">
                                        <value.icon className="h-7 w-7 text-primary" />
                                    </div>
                                    <h3 className="mb-2 text-xl font-semibold">
                                        {value.title}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        {value.description}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Timeline Section */}
            <section className="border-b py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Our Journey
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            From a small startup to the world's leading digital
                            marketplace.
                        </p>
                    </div>

                    <div className="mx-auto max-w-4xl">
                        <div className="relative">
                            {/* Timeline line */}
                            <div className="absolute top-0 left-4 h-full w-0.5 bg-primary/20 md:left-1/2" />

                            {milestones.map((milestone, index) => (
                                <div
                                    key={index}
                                    className={`relative mb-8 flex items-start gap-6 md:gap-12 ${
                                        index % 2 === 0
                                            ? 'md:flex-row'
                                            : 'md:flex-row-reverse'
                                    }`}
                                >
                                    {/* Timeline dot */}
                                    <div className="absolute left-4 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-4 border-background bg-primary md:left-1/2">
                                        <div className="h-2 w-2 rounded-full bg-white" />
                                    </div>

                                    {/* Content */}
                                    <div
                                        className={`ml-12 flex-1 md:ml-0 md:w-1/2 ${
                                            index % 2 === 0
                                                ? 'md:pr-12 md:text-right'
                                                : 'md:pl-12 md:text-left'
                                        }`}
                                    >
                                        <div className="mb-1 text-sm font-semibold text-primary">
                                            {milestone.year}
                                        </div>
                                        <h3 className="mb-2 text-xl font-bold">
                                            {milestone.title}
                                        </h3>
                                        <p className="text-muted-foreground">
                                            {milestone.description}
                                        </p>
                                    </div>

                                    {/* Spacer for opposite side */}
                                    <div className="hidden flex-1 md:block md:w-1/2" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Team Section */}
            <section className="border-b bg-muted/20 py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Meet Our Leadership
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            The passionate team driving Dev Market's mission
                            forward.
                        </p>
                    </div>

                    <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {team.map((member, index) => (
                            <Card
                                key={index}
                                className="group overflow-hidden border-2 transition-all hover:border-primary/50"
                            >
                                <CardContent className="p-0">
                                    <div className="aspect-square overflow-hidden bg-muted">
                                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                                            <Users className="h-16 w-16 text-primary/40" />
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <h3 className="text-lg font-semibold">
                                            {member.name}
                                        </h3>
                                        <p className="mb-2 text-sm font-medium text-primary">
                                            {member.role}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {member.description}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Choose Us Section */}
            <section className="border-b py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Why Choose Dev Market?
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            We're not just another marketplace. Here's what sets
                            us apart.
                        </p>
                    </div>

                    <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2 lg:grid-cols-3">
                        <div className="flex gap-4">
                            <div className="shrink-0">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                    <Shield className="h-6 w-6 text-primary" />
                                </div>
                            </div>
                            <div>
                                <h3 className="mb-2 text-lg font-semibold">
                                    Rigorous Quality Review
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Every product is thoroughly reviewed by our
                                    expert team to ensure it meets the highest
                                    standards.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="shrink-0">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                    <Zap className="h-6 w-6 text-primary" />
                                </div>
                            </div>
                            <div>
                                <h3 className="mb-2 text-lg font-semibold">
                                    Instant Downloads
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Get immediate access to your purchased
                                    products with our fast and secure delivery
                                    system.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="shrink-0">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                    <Award className="h-6 w-6 text-primary" />
                                </div>
                            </div>
                            <div>
                                <h3 className="mb-2 text-lg font-semibold">
                                    Fair Pricing
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Competitive prices with transparent pricing
                                    models and no hidden fees.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="shrink-0">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                    <Code2 className="h-6 w-6 text-primary" />
                                </div>
                            </div>
                            <div>
                                <h3 className="mb-2 text-lg font-semibold">
                                    Clean Code Standards
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    All code products follow industry best
                                    practices and are well-documented.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="shrink-0">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                    <Users className="h-6 w-6 text-primary" />
                                </div>
                            </div>
                            <div>
                                <h3 className="mb-2 text-lg font-semibold">
                                    Dedicated Support
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Our support team and seller community are
                                    here to help you succeed.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="shrink-0">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                    <Rocket className="h-6 w-6 text-primary" />
                                </div>
                            </div>
                            <div>
                                <h3 className="mb-2 text-lg font-semibold">
                                    Regular Updates
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Products are regularly updated to stay
                                    compatible with the latest technologies.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-b bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 py-16 md:py-24">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Ready to Join Our Community?
                        </h2>
                        <p className="mb-8 text-lg text-muted-foreground">
                            Whether you're a creator looking to sell or a
                            developer seeking quality products, Dev Market is
                            here for you.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Button size="lg" className="gap-2" asChild>
                                <Link href="/register">
                                    Get Started Free
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link href="/products">Browse Products</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
