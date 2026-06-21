import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { type ForumTopic } from '@/types';
import { Head } from '@inertiajs/react';
import {
    ArrowRight,
    ExternalLink,
    Flame,
    MessageSquare,
    TrendingUp,
    Users,
} from 'lucide-react';

interface ForumPageProps {
    topics?: ForumTopic[];
    stats?: {
        members: string;
        topics: string;
        posts: string;
        online: string;
    };
}

const mockTopics: ForumTopic[] = [
    {
        id: 1,
        title: 'Best practices for product descriptions that convert',
        author: 'SarahChen',
        replies: 47,
        views: 1250,
        lastActivity: '2 hours ago',
        category: 'Seller Tips',
        isHot: true,
    },
    {
        id: 2,
        title: 'React 19 vs Vue 3 - Which should I learn first?',
        author: 'DevNewbie',
        replies: 89,
        views: 3200,
        lastActivity: '30 minutes ago',
        category: 'Development',
        isHot: true,
    },
    {
        id: 3,
        title: 'How to handle tax reporting for digital product sales',
        author: 'TaxPro2024',
        replies: 23,
        views: 890,
        lastActivity: '5 hours ago',
        category: 'Business',
        isHot: false,
    },
    {
        id: 4,
        title: 'Showcase: My first $10k month as a theme developer',
        author: 'ThemeMaster',
        replies: 156,
        views: 5400,
        lastActivity: '1 hour ago',
        category: 'Success Stories',
        isHot: true,
    },
    {
        id: 5,
        title: 'WordPress 6.5 compatibility issues - anyone else?',
        author: 'WPDev',
        replies: 34,
        views: 1100,
        lastActivity: '3 hours ago',
        category: 'Development',
        isHot: false,
    },
    {
        id: 6,
        title: 'Pricing strategy for premium plugins - what works?',
        author: 'PluginKing',
        replies: 67,
        views: 2100,
        lastActivity: '4 hours ago',
        category: 'Seller Tips',
        isHot: false,
    },
];

const mockStats = {
    members: '45.2K',
    topics: '12.8K',
    posts: '89.5K',
    online: '1,247',
};

export default function ForumPage({
    topics = mockTopics,
    stats = mockStats,
}: ForumPageProps) {
    return (
        <>
            <Head>
                <title>Community Forum - Dev Market</title>
                <meta
                    name="description"
                    content="Join the Dev Market community forum. Connect with fellow sellers, share tips, ask questions, and grow your digital business together."
                />
                <meta
                    name="keywords"
                    content="forum, community, discussion, seller tips, development, support"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-16 md:py-24">
                <div className="relative z-10 container">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <MessageSquare className="h-4 w-4" />
                            <span>Community Forum</span>
                        </div>
                        <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                            Connect, Learn &
                            <span className="block text-primary">
                                Grow Together
                            </span>
                        </h1>
                        <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg">
                            Join thousands of sellers, developers, and creators
                            in our vibrant community. Share knowledge, ask
                            questions, and build connections that help your
                            business thrive.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Button
                                size="lg"
                                className="gap-2"
                                asChild
                            >
                                <a
                                    href="https://forum.devmarketplace.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Visit Forum
                                    <ExternalLink className="h-4 w-4" />
                                </a>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <a href="#discussions">
                                    Browse Discussions
                                </a>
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
                    <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                        <div className="text-center">
                            <div className="mb-2 flex items-center justify-center">
                                <Users className="h-8 w-8 text-primary" />
                            </div>
                            <div className="text-3xl font-bold text-primary md:text-4xl">
                                {stats.members}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Members
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 flex items-center justify-center">
                                <MessageSquare className="h-8 w-8 text-primary" />
                            </div>
                            <div className="text-3xl font-bold text-primary md:text-4xl">
                                {stats.topics}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Topics
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 flex items-center justify-center">
                                <TrendingUp className="h-8 w-8 text-primary" />
                            </div>
                            <div className="text-3xl font-bold text-primary md:text-4xl">
                                {stats.posts}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Posts
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2 flex items-center justify-center">
                                <div className="relative">
                                    <div className="absolute h-3 w-3 rounded-full bg-emerald-500" />
                                    <Users className="h-8 w-8 text-primary" />
                                </div>
                            </div>
                            <div className="text-3xl font-bold text-primary md:text-4xl">
                                {stats.online}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Online Now
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Forum Categories */}
            <section className="border-b py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Forum Categories
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            Find discussions on topics that matter to you
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            {
                                title: 'Seller Tips',
                                description:
                                    'Strategies and advice for growing your marketplace business',
                                icon: TrendingUp,
                                topics: 2340,
                                color: 'bg-blue-500/10 text-blue-600',
                            },
                            {
                                title: 'Development',
                                description:
                                    'Technical discussions, code reviews, and programming help',
                                icon: MessageSquare,
                                topics: 4560,
                                color: 'bg-emerald-500/10 text-emerald-600',
                            },
                            {
                                title: 'Design & UX',
                                description:
                                    'Design inspiration, feedback, and user experience tips',
                                icon: Users,
                                topics: 1890,
                                color: 'bg-purple-500/10 text-purple-600',
                            },
                            {
                                title: 'Marketing',
                                description:
                                    'Promotion strategies, SEO, and customer acquisition',
                                icon: TrendingUp,
                                topics: 1230,
                                color: 'bg-orange-500/10 text-orange-600',
                            },
                            {
                                title: 'Success Stories',
                                description:
                                    'Celebrate wins and learn from successful sellers',
                                icon: Flame,
                                topics: 890,
                                color: 'bg-rose-500/10 text-rose-600',
                            },
                            {
                                title: 'General Chat',
                                description:
                                    'Casual conversations and community bonding',
                                icon: MessageSquare,
                                topics: 2100,
                                color: 'bg-slate-500/10 text-slate-600',
                            },
                        ].map((category) => (
                            <Card
                                key={category.title}
                                className="group cursor-pointer border-2 transition-all hover:border-primary/50 hover:shadow-lg"
                            >
                                <CardHeader>
                                    <div
                                        className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${category.color}`}
                                    >
                                        <category.icon className="h-6 w-6" />
                                    </div>
                                    <CardTitle className="flex items-center justify-between">
                                        {category.title}
                                        <Badge variant="secondary">
                                            {category.topics.toLocaleString()}{' '}
                                            topics
                                        </Badge>
                                    </CardTitle>
                                    <CardDescription>
                                        {category.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <a
                                        href="https://forum.devmarketplace.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:underline"
                                    >
                                        Browse Category
                                        <ArrowRight className="h-4 w-4" />
                                    </a>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Trending Discussions */}
            <section id="discussions" className="border-b bg-muted/20 py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 flex items-center justify-between">
                        <div>
                            <h2 className="mb-2 text-3xl font-bold md:text-4xl">
                                Trending Discussions
                            </h2>
                            <p className="text-muted-foreground">
                                Hot topics from the community right now
                            </p>
                        </div>
                        <Button variant="outline" asChild>
                            <a
                                href="https://forum.devmarketplace.com"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View All
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </a>
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {topics.map((topic) => (
                            <Card
                                key={topic.id}
                                className="group transition-all hover:border-primary/50 hover:shadow-md"
                            >
                                <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
                                    <div className="flex-1">
                                        <div className="mb-2 flex flex-wrap items-center gap-2">
                                            <Badge variant="outline">
                                                {topic.category}
                                            </Badge>
                                            {topic.isHot && (
                                                <Badge className="gap-1">
                                                    <Flame className="h-3 w-3" />
                                                    Hot
                                                </Badge>
                                            )}
                                        </div>
                                        <h3 className="mb-2 text-lg font-semibold group-hover:text-primary">
                                            <a
                                                href="https://forum.devmarketplace.com"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {topic.title}
                                            </a>
                                        </h3>
                                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                                            <span>by {topic.author}</span>
                                            <span>•</span>
                                            <span>{topic.lastActivity}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6 text-sm text-muted-foreground md:text-right">
                                        <div>
                                            <div className="font-semibold text-foreground">
                                                {topic.replies.toLocaleString()}
                                            </div>
                                            <div>replies</div>
                                        </div>
                                        <div>
                                            <div className="font-semibold text-foreground">
                                                {topic.views.toLocaleString()}
                                            </div>
                                            <div>views</div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-b bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 py-16 md:py-24">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Ready to Join the Conversation?
                        </h2>
                        <p className="mb-8 text-lg text-muted-foreground">
                            Connect with thousands of sellers and developers.
                            Share your knowledge, ask questions, and grow your
                            network.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Button
                                size="lg"
                                className="gap-2"
                                asChild
                            >
                                <a
                                    href="https://forum.devmarketplace.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Join the Forum
                                    <ExternalLink className="h-4 w-4" />
                                </a>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <a href="/guidelines">
                                    Community Guidelines
                                </a>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
