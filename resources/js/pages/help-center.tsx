import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Head, useForm } from '@inertiajs/react';
import {
    HelpCircle,
    BookOpen,
    MessageCircle,
    Mail,
    Phone,
    Clock,
    ChevronRight,
    CheckCircle,
    Send,
} from 'lucide-react';
import { FormEvent } from 'react';

interface HelpCategory {
    icon: React.ElementType;
    title: string;
    description: string;
    href: string;
}

interface HelpCenterPageProps {
    categories?: HelpCategory[];
}

const defaultCategories: HelpCategory[] = [
    {
        icon: BookOpen,
        title: 'Documentation',
        description: 'Browse our comprehensive guides and tutorials',
        href: '/docs',
    },
    {
        icon: MessageCircle,
        title: 'Contact Support',
        description: 'Get direct help from our support team',
        href: '/support',
    },
    {
        icon: HelpCircle,
        title: 'FAQs',
        description: 'Find answers to commonly asked questions',
        href: '/faqs',
    },
];

interface HelpFormData {
    name: string;
    email: string;
    subject: string;
    category: string;
    message: string;
}

export default function HelpCenterPage({ categories }: HelpCenterPageProps) {
    const displayCategories = categories || defaultCategories;

    const { data, setData, post, processing, errors, reset } = useForm<HelpFormData>({
        name: '',
        email: '',
        subject: '',
        category: '',
        message: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/help/contact', {
            onSuccess: () => reset(),
        });
    };

    return (
        <>
            <Head>
                <title>Help Center - Dev Market</title>
                <meta
                    name="description"
                    content="Find answers, get support, and learn how to make the most of Dev Market. Browse our documentation, FAQs, and contact options."
                />
                <meta
                    name="keywords"
                    content="help center, support, documentation, FAQs, Dev Market help"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <HelpCircle className="h-4 w-4" />
                            <span>We're Here to Help</span>
                        </div>
                        <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            Help Center
                        </h1>
                        <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
                            Find answers to your questions, browse our documentation,
                            or reach out to our support team for personalized assistance.
                        </p>
                    </div>
                </div>
            </section>

            {/* Quick Links Section */}
            <section className="border-b py-12">
                <div className="container">
                    <h2 className="mb-8 text-center text-2xl font-bold">
                        How Can We Help You?
                    </h2>
                    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
                        {displayCategories.map((category) => (
                            <a
                                key={category.title}
                                href={category.href}
                                className="group flex flex-col items-center rounded-xl border bg-card p-6 text-center transition-all hover:border-primary hover:shadow-md"
                            >
                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/20">
                                    <category.icon className="h-7 w-7 text-primary" />
                                </div>
                                <h3 className="mb-2 font-semibold">{category.title}</h3>
                                <p className="mb-3 text-sm text-muted-foreground">
                                    {category.description}
                                </p>
                                <span className="flex items-center gap-1 text-sm font-medium text-primary">
                                    Learn more
                                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </span>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Form Section */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-4xl">
                        <div className="mb-10 text-center">
                            <h2 className="mb-3 text-2xl font-bold md:text-3xl">
                                Contact Us
                            </h2>
                            <p className="text-muted-foreground">
                                Can't find what you're looking for? Send us a message and
                                we'll get back to you as soon as possible.
                            </p>
                        </div>

                        <div className="grid gap-8 lg:grid-cols-3">
                            {/* Contact Info */}
                            <div className="lg:col-span-1">
                                <Card className="h-full border-2 bg-muted/30">
                                    <CardHeader>
                                        <CardTitle className="text-lg">
                                            Contact Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-start gap-3">
                                            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                            <div>
                                                <p className="font-medium">Email</p>
                                                <a
                                                    href="mailto:support@devmarket.com"
                                                    className="text-sm text-muted-foreground hover:text-primary"
                                                >
                                                    support@devmarket.com
                                                </a>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                            <div>
                                                <p className="font-medium">Phone</p>
                                                <p className="text-sm text-muted-foreground">
                                                    +1 (555) 123-4567
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                            <div>
                                                <p className="font-medium">Business Hours</p>
                                                <p className="text-sm text-muted-foreground">
                                                    Mon - Fri: 9AM - 6PM EST
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Contact Form */}
                            <div className="lg:col-span-2">
                                <Card className="border-2">
                                    <CardHeader>
                                        <CardTitle className="text-lg">
                                            Send Us a Message
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <form onSubmit={handleSubmit} className="space-y-6">
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="name">
                                                        Your Name <span className="text-destructive">*</span>
                                                    </Label>
                                                    <Input
                                                        id="name"
                                                        type="text"
                                                        placeholder="John Doe"
                                                        value={data.name}
                                                        onChange={(e) =>
                                                            setData('name', e.target.value)
                                                        }
                                                        className={
                                                            errors.name
                                                                ? 'border-destructive'
                                                                : ''
                                                        }
                                                    />
                                                    {errors.name && (
                                                        <p className="text-sm text-destructive">
                                                            {errors.name}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="email">
                                                        Email Address{' '}
                                                        <span className="text-destructive">*</span>
                                                    </Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        placeholder="john@example.com"
                                                        value={data.email}
                                                        onChange={(e) =>
                                                            setData('email', e.target.value)
                                                        }
                                                        className={
                                                            errors.email
                                                                ? 'border-destructive'
                                                                : ''
                                                        }
                                                    />
                                                    {errors.email && (
                                                        <p className="text-sm text-destructive">
                                                            {errors.email}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="category">
                                                        Category{' '}
                                                        <span className="text-destructive">*</span>
                                                    </Label>
                                                    <Select
                                                        value={data.category}
                                                        onValueChange={(value) =>
                                                            setData('category', value)
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            id="category"
                                                            className={
                                                                errors.category
                                                                    ? 'border-destructive'
                                                                    : ''
                                                            }
                                                        >
                                                            <SelectValue placeholder="Select a category" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="account">
                                                                Account Issues
                                                            </SelectItem>
                                                            <SelectItem value="billing">
                                                                Billing & Payments
                                                            </SelectItem>
                                                            <SelectItem value="technical">
                                                                Technical Support
                                                            </SelectItem>
                                                            <SelectItem value="seller">
                                                                Seller Questions
                                                            </SelectItem>
                                                            <SelectItem value="feedback">
                                                                Feedback & Suggestions
                                                            </SelectItem>
                                                            <SelectItem value="other">
                                                                Other
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    {errors.category && (
                                                        <p className="text-sm text-destructive">
                                                            {errors.category}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="subject">
                                                        Subject{' '}
                                                        <span className="text-destructive">*</span>
                                                    </Label>
                                                    <Input
                                                        id="subject"
                                                        type="text"
                                                        placeholder="Brief description of your issue"
                                                        value={data.subject}
                                                        onChange={(e) =>
                                                            setData('subject', e.target.value)
                                                        }
                                                        className={
                                                            errors.subject
                                                                ? 'border-destructive'
                                                                : ''
                                                        }
                                                    />
                                                    {errors.subject && (
                                                        <p className="text-sm text-destructive">
                                                            {errors.subject}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="message">
                                                    Message{' '}
                                                    <span className="text-destructive">*</span>
                                                </Label>
                                                <Textarea
                                                    id="message"
                                                    placeholder="Please describe your question or issue in detail..."
                                                    rows={5}
                                                    value={data.message}
                                                    onChange={(e) =>
                                                        setData('message', e.target.value)
                                                    }
                                                    className={
                                                        errors.message
                                                            ? 'border-destructive'
                                                            : ''
                                                    }
                                                />
                                                {errors.message && (
                                                    <p className="text-sm text-destructive">
                                                        {errors.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <p className="text-sm text-muted-foreground">
                                                    <CheckCircle className="mr-1 inline h-4 w-4 text-green-500" />
                                                    We typically respond within 24 hours
                                                </p>
                                                <Button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="gap-2"
                                                >
                                                    <Send className="h-4 w-4" />
                                                    Send Message
                                                </Button>
                                            </div>
                                        </form>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Popular Articles Section */}
            <section className="border-t bg-muted/30 py-12">
                <div className="container">
                    <h2 className="mb-8 text-center text-2xl font-bold">
                        Popular Help Articles
                    </h2>
                    <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
                        {[
                            {
                                title: 'Getting Started with Dev Market',
                                category: 'Basics',
                            },
                            {
                                title: 'How to Purchase and Download Items',
                                category: 'Buying',
                            },
                            {
                                title: 'Seller Guidelines and Requirements',
                                category: 'Selling',
                            },
                            {
                                title: 'Understanding Our Refund Policy',
                                category: 'Billing',
                            },
                            {
                                title: 'Securing Your Account with 2FA',
                                category: 'Security',
                            },
                            {
                                title: 'API Integration Guide',
                                category: 'Developers',
                            },
                        ].map((article, index) => (
                            <a
                                key={index}
                                href="/docs"
                                className="group flex items-center justify-between rounded-lg border bg-card p-4 transition-all hover:border-primary hover:shadow-sm"
                            >
                                <div>
                                    <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-primary">
                                        {article.category}
                                    </span>
                                    <p className="font-medium">{article.title}</p>
                                </div>
                                <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
