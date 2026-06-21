import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    ChevronDown,
    CreditCard,
    FileText,
    HelpCircle,
    MessageCircle,
    Search,
    Shield,
    ShoppingCart,
    Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface FAQItem {
    question: string;
    answer: string;
}

interface FAQCategory {
    id: string;
    title: string;
    icon: React.ElementType;
    faqs: FAQItem[];
}

interface FAQsPageProps {
    categories?: FAQCategory[];
}

const defaultCategories: FAQCategory[] = [
    {
        id: 'general',
        title: 'General Questions',
        icon: HelpCircle,
        faqs: [
            {
                question: 'What is Dev Market?',
                answer: 'Dev Market is a leading digital marketplace where creators can sell code scripts, plugins, themes, and other digital assets. We connect talented developers with customers worldwide, providing a secure platform for buying and selling high-quality digital products.',
            },
            {
                question: 'How do I create an account?',
                answer: 'Creating an account is simple and free. Click the "Sign Up" button in the top right corner, enter your email address and create a password. You can also sign up using your Google or GitHub account. After registration, you\'ll receive a verification email to activate your account.',
            },
            {
                question: 'Is Dev Market free to use?',
                answer: 'Yes, creating an account and browsing our marketplace is completely free. You only pay when you purchase a product. For sellers, we charge a small commission on each sale, which varies based on whether you sell exclusively on our platform.',
            },
            {
                question: 'What payment methods do you accept?',
                answer: 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and in some regions, local payment methods. All payments are processed securely through our payment partners.',
            },
        ],
    },
    {
        id: 'buying',
        title: 'Buying & Purchases',
        icon: ShoppingCart,
        faqs: [
            {
                question: 'How do I purchase a product?',
                answer: 'To purchase a product, click the "Buy Now" or "Add to Cart" button on the product page. You\'ll be guided through our secure checkout process where you can review your order and complete payment. Once purchased, you\'ll have immediate access to download the product.',
            },
            {
                question: 'What license do I get with my purchase?',
                answer: 'Most products come with a standard license that allows use in a single project. Extended licenses are available for products that will be used in multiple projects or for commercial redistribution. Check the product page for specific license details.',
            },
            {
                question: 'Can I get a refund?',
                answer: "Yes, we offer refunds within 30 days of purchase if the product doesn't work as described, is materially different from the preview, or has defects that cannot be fixed. Visit our Refund Policy page for complete details.",
            },
            {
                question: 'How do I download my purchased items?',
                answer: 'After completing your purchase, go to your Dashboard and click on "Downloads". All your purchased items will be listed there with download links. You can download items as many times as needed, and you\'ll always have access to the latest version.',
            },
            {
                question: 'Do I get updates for purchased items?',
                answer: "Yes, when a seller updates a product you've purchased, you'll receive a notification and can download the updated version from your Downloads page at no additional cost.",
            },
        ],
    },
    {
        id: 'selling',
        title: 'Selling on Dev Market',
        icon: CreditCard,
        faqs: [
            {
                question: 'How do I become a seller?',
                answer: "To become a seller, go to your account settings and apply for a seller account. You'll need to provide some information about yourself and agree to our seller terms. Once approved, you can start uploading products for review.",
            },
            {
                question: 'What are the seller fees?',
                answer: 'Our commission rates depend on exclusivity. Exclusive sellers (who sell only on Dev Market) pay a lower commission rate of 12.5-20%. Non-exclusive sellers pay 25-30%. The exact rate depends on your sales volume and product category.',
            },
            {
                question: 'How do I get paid?',
                answer: 'Earnings are added to your account after each sale. You can request a withdrawal via PayPal, Payoneer, or direct bank transfer once your available earnings reach the minimum threshold ($50 for PayPal, $500 for bank transfer). Payouts are processed within 5-7 business days.',
            },
            {
                question: 'What products can I sell?',
                answer: 'You can sell code scripts, plugins, themes, templates, graphics, and other digital assets that you own or have the rights to sell. All products must be original or properly licensed, and must pass our quality review process.',
            },
            {
                question: 'How long does the review process take?',
                answer: "Our team typically reviews submissions within 3-5 business days. Complex items may take longer. You'll receive an email notification once your product is approved or if revisions are needed.",
            },
        ],
    },
    {
        id: 'account',
        title: 'Account & Security',
        icon: Shield,
        faqs: [
            {
                question: 'How do I reset my password?',
                answer: 'Click "Forgot Password" on the login page and enter your email address. You\'ll receive a password reset link within a few minutes. If you don\'t see the email, check your spam folder or contact support.',
            },
            {
                question: 'How do I enable two-factor authentication?',
                answer: 'Go to your Account Settings, then Security, and click "Enable 2FA". You can use an authenticator app (like Google Authenticator) or receive codes via SMS. We highly recommend enabling 2FA for enhanced account security.',
            },
            {
                question: 'Can I change my username?',
                answer: "For security and consistency reasons, usernames cannot be changed after account creation. If you absolutely need a different username, you'll need to create a new account. Contact support if you need assistance transferring your purchases.",
            },
            {
                question: 'How do I delete my account?',
                answer: "To delete your account, go to Account Settings > Privacy > Delete Account. Please note that this action is permanent and you'll lose access to all purchased items and earnings. Make sure to download any purchased items before deletion.",
            },
        ],
    },
    {
        id: 'technical',
        title: 'Technical Support',
        icon: Zap,
        faqs: [
            {
                question: "A product I bought isn't working. What should I do?",
                answer: 'First, check the product documentation and FAQ section on the product page. If that doesn\'t help, contact the seller directly through the "Support" tab on the product page. If the seller doesn\'t respond within 48 hours, contact our support team.',
            },
            {
                question: 'How do I report a bug or security issue?',
                answer: 'For security vulnerabilities, please email security@devmarket.com with details. For general bugs, use the "Report a Problem" link in the footer or contact support. We appreciate responsible disclosure and will investigate all reports promptly.',
            },
            {
                question: 'What browsers are supported?',
                answer: 'Dev Market supports all modern browsers including Chrome, Firefox, Safari, and Edge (latest two versions). For the best experience, we recommend using the latest version of Chrome or Firefox.',
            },
            {
                question: 'Is there an API available?',
                answer: 'Yes, we offer a REST API for developers. API access is available for sellers and partners. Visit our Documentation page for API documentation and to request API credentials.',
            },
        ],
    },
];

export default function FAQsPage({ categories }: FAQsPageProps) {
    const displayCategories = categories || defaultCategories;
    const [searchQuery, setSearchQuery] = useState('');
    const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

    const toggleItem = (id: string) => {
        setOpenItems((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const filteredCategories = useMemo(() => {
        if (!searchQuery.trim()) {
            return displayCategories;
        }

        const query = searchQuery.toLowerCase();
        return displayCategories
            .map((category) => ({
                ...category,
                faqs: category.faqs.filter(
                    (faq) =>
                        faq.question.toLowerCase().includes(query) ||
                        faq.answer.toLowerCase().includes(query),
                ),
            }))
            .filter((category) => category.faqs.length > 0);
    }, [searchQuery, displayCategories]);

    const totalFaqs = displayCategories.reduce(
        (sum, category) => sum + category.faqs.length,
        0,
    );

    return (
        <>
            <Head>
                <title>FAQs - Dev Market</title>
                <meta
                    name="description"
                    content="Find answers to frequently asked questions about Dev Market. Learn about buying, selling, payments, and more."
                />
                <meta
                    name="keywords"
                    content="FAQ, frequently asked questions, help, support, Dev Market"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <HelpCircle className="h-4 w-4" />
                            <span>Got Questions?</span>
                        </div>
                        <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            Frequently Asked Questions
                        </h1>
                        <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
                            Find quick answers to common questions about Dev Market
                            Market. Can't find what you're looking for? Contact
                            our support team.
                        </p>

                        {/* Search Bar */}
                        <div className="mx-auto max-w-xl">
                            <div className="relative">
                                <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search questions..."
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    className="h-12 pr-4 pl-12"
                                />
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {totalFaqs} questions across{' '}
                                {displayCategories.length} categories
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Category Navigation */}
            <section className="border-b bg-muted/30 py-4">
                <div className="container">
                    <div className="flex flex-wrap justify-center gap-2">
                        {displayCategories.map((category) => (
                            <a
                                key={category.id}
                                href={`#${category.id}`}
                                className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
                            >
                                <category.icon className="h-4 w-4" />
                                {category.title}
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQs Content */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl">
                        {filteredCategories.length === 0 ? (
                            <Card className="border-2">
                                <CardContent className="flex flex-col items-center p-8 text-center">
                                    <Search className="mb-4 h-12 w-12 text-muted-foreground" />
                                    <h3 className="mb-2 text-lg font-semibold">
                                        No results found
                                    </h3>
                                    <p className="mb-4 text-muted-foreground">
                                        We couldn't find any questions matching
                                        "{searchQuery}". Try different keywords
                                        or browse the categories below.
                                    </p>
                                    <Button
                                        variant="outline"
                                        onClick={() => setSearchQuery('')}
                                    >
                                        Clear Search
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-10">
                                {filteredCategories.map((category) => (
                                    <div
                                        key={category.id}
                                        id={category.id}
                                        className="scroll-mt-24"
                                    >
                                        <div className="mb-6 flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                                <category.icon className="h-5 w-5 text-primary" />
                                            </div>
                                            <h2 className="text-xl font-bold">
                                                {category.title}
                                            </h2>
                                            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                                                {category.faqs.length} questions
                                            </span>
                                        </div>

                                        <Card className="border-2">
                                            <CardContent className="p-0">
                                                <div className="divide-y">
                                                    {category.faqs.map(
                                                        (faq, faqIndex) => {
                                                            const itemId = `${category.id}-${faqIndex}`;
                                                            const isOpen =
                                                                openItems[
                                                                    itemId
                                                                ] || false;

                                                            return (
                                                                <Collapsible
                                                                    key={
                                                                        faqIndex
                                                                    }
                                                                    open={
                                                                        isOpen
                                                                    }
                                                                    onOpenChange={() =>
                                                                        toggleItem(
                                                                            itemId,
                                                                        )
                                                                    }
                                                                >
                                                                    <CollapsibleTrigger className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-muted/50">
                                                                        <span className="pr-4 font-medium">
                                                                            {
                                                                                faq.question
                                                                            }
                                                                        </span>
                                                                        <ChevronDown
                                                                            className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 ${
                                                                                isOpen
                                                                                    ? 'rotate-180'
                                                                                    : ''
                                                                            }`}
                                                                        />
                                                                    </CollapsibleTrigger>
                                                                    <CollapsibleContent>
                                                                        <div className="border-t bg-muted/30 px-4 py-4">
                                                                            <p className="leading-relaxed text-muted-foreground">
                                                                                {
                                                                                    faq.answer
                                                                                }
                                                                            </p>
                                                                        </div>
                                                                    </CollapsibleContent>
                                                                </Collapsible>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Still Need Help */}
                        <Card className="mt-12 border-2 border-primary/20 bg-primary/5">
                            <CardContent className="flex flex-col items-center p-8 text-center">
                                <MessageCircle className="mb-4 h-12 w-12 text-primary" />
                                <h3 className="mb-2 text-xl font-semibold">
                                    Still Need Help?
                                </h3>
                                <p className="mb-6 max-w-md text-muted-foreground">
                                    Can't find the answer you're looking for?
                                    Our support team is here to help you with
                                    any questions.
                                </p>
                                <div className="flex flex-col gap-3 sm:flex-row">
                                    <Button asChild>
                                        <Link href="/support">
                                            Contact Support
                                        </Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href="/help">Help Center</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Links */}
                        <div className="mt-8 grid gap-4 sm:grid-cols-3">
                            <Link
                                href="/docs"
                                className="group flex items-center gap-3 rounded-lg border bg-card p-4 transition-colors hover:border-primary"
                            >
                                <BookOpen className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="font-medium">Documentation</p>
                                    <p className="text-sm text-muted-foreground">
                                        Browse guides & tutorials
                                    </p>
                                </div>
                            </Link>
                            <Link
                                href="/refund-policy"
                                className="group flex items-center gap-3 rounded-lg border bg-card p-4 transition-colors hover:border-primary"
                            >
                                <FileText className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="font-medium">Refund Policy</p>
                                    <p className="text-sm text-muted-foreground">
                                        Learn about refunds
                                    </p>
                                </div>
                            </Link>
                            <Link
                                href="/terms"
                                className="group flex items-center gap-3 rounded-lg border bg-card p-4 transition-colors hover:border-primary"
                            >
                                <Shield className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="font-medium">
                                        Terms of Service
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Read our terms
                                    </p>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
