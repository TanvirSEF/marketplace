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
    Headphones,
    Mail,
    Phone,
    MapPin,
    Clock,
    MessageSquare,
    Send,
    CheckCircle,
    AlertCircle,
    FileText,
    Users,
    CreditCard,
    Shield,
    Zap,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface SupportChannel {
    icon: React.ElementType;
    title: string;
    description: string;
    contact: string;
    responseTime: string;
    available: string;
}

interface IssueType {
    value: string;
    label: string;
    icon: React.ElementType;
}

interface PriorityLevel {
    value: string;
    label: string;
    color: string;
}

const supportChannels: SupportChannel[] = [
    {
        icon: Mail,
        title: 'Email Support',
        description: 'Send us a detailed message',
        contact: 'support@devmarket.com',
        responseTime: 'Within 24 hours',
        available: '24/7',
    },
    {
        icon: Phone,
        title: 'Phone Support',
        description: 'Speak directly with our team',
        contact: '+1 (555) 123-4567',
        responseTime: 'Immediate',
        available: 'Mon-Fri, 9AM-6PM EST',
    },
    {
        icon: MessageSquare,
        title: 'Live Chat',
        description: 'Chat with a support agent',
        contact: 'Start Chat',
        responseTime: 'Usually within 5 minutes',
        available: 'Mon-Fri, 9AM-9PM EST',
    },
];

const issueTypes: IssueType[] = [
    { value: 'account', label: 'Account Issues', icon: Users },
    { value: 'billing', label: 'Billing & Payments', icon: CreditCard },
    { value: 'technical', label: 'Technical Problems', icon: Zap },
    { value: 'security', label: 'Security Concerns', icon: Shield },
    { value: 'seller', label: 'Seller Support', icon: FileText },
    { value: 'feedback', label: 'Feedback & Suggestions', icon: MessageSquare },
    { value: 'other', label: 'Other', icon: AlertCircle },
];

const priorityLevels: PriorityLevel[] = [
    { value: 'low', label: 'Low - General inquiry', color: 'text-green-600' },
    { value: 'medium', label: 'Medium - Need help soon', color: 'text-yellow-600' },
    { value: 'high', label: 'High - Urgent issue', color: 'text-orange-600' },
    { value: 'critical', label: 'Critical - Account blocked', color: 'text-red-600' },
];

interface FormData {
    name: string;
    email: string;
    subject: string;
    issue_type: string;
    priority: string;
    order_id: string;
    message: string;
}

export default function ContactSupportPage() {
    const [submitted, setSubmitted] = useState(false);
    const [ticketRef] = useState(() => `#KRM-${Date.now().toString().slice(-8)}`);

    const { data, setData, post, processing, errors, reset } = useForm<FormData>({
        name: '',
        email: '',
        subject: '',
        issue_type: '',
        priority: '',
        order_id: '',
        message: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/support/ticket', {
            onSuccess: () => {
                setSubmitted(true);
                reset();
            },
        });
    };

    return (
        <>
            <Head>
                <title>Contact Support - Dev Market</title>
                <meta
                    name="description"
                    content="Get help from our dedicated support team. Submit a support ticket, start a live chat, or find answers to common questions."
                />
                <meta
                    name="keywords"
                    content="support, contact, help, customer service, Dev Market support"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <Headphones className="h-4 w-4" />
                            <span>24/7 Support Available</span>
                        </div>
                        <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                            Contact Support
                        </h1>
                        <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
                            Our dedicated support team is here to help you with any
                            questions or issues. Choose your preferred contact method
                            below.
                        </p>
                    </div>
                </div>
            </section>

            {/* Support Channels */}
            <section className="border-b py-10">
                <div className="container">
                    <h2 className="mb-6 text-center text-xl font-bold">
                        Ways to Reach Us
                    </h2>
                    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
                        {supportChannels.map((channel) => (
                            <Card
                                key={channel.title}
                                className="border-2 transition-all hover:border-primary"
                            >
                                <CardContent className="p-6 text-center">
                                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                                        <channel.icon className="h-7 w-7 text-primary" />
                                    </div>
                                    <h3 className="mb-2 font-semibold">
                                        {channel.title}
                                    </h3>
                                    <p className="mb-3 text-sm text-muted-foreground">
                                        {channel.description}
                                    </p>
                                    <p className="mb-1 font-medium text-primary">
                                        {channel.contact}
                                    </p>
                                    <div className="space-y-1 text-xs text-muted-foreground">
                                        <p>Response: {channel.responseTime}</p>
                                        <p>Available: {channel.available}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Support Ticket Form */}
            <section className="py-12 md:py-16">
                <div className="container">
                    <div className="mx-auto max-w-3xl">
                        {submitted ? (
                            <Card className="border-2 border-green-500/20 bg-green-500/5">
                                <CardContent className="flex flex-col items-center p-8 text-center">
                                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                                        <CheckCircle className="h-8 w-8 text-green-600" />
                                    </div>
                                    <h2 className="mb-2 text-2xl font-bold text-green-700 dark:text-green-400">
                                        Ticket Submitted!
                                    </h2>
                                    <p className="mb-6 text-muted-foreground">
                                        Thank you for contacting us. We've received your
                                        message and will respond within 24 hours.
                                    </p>
                                    <p className="mb-6 text-sm">
                                        Ticket Reference:{' '}
                                        <span className="font-mono font-medium">
                                            {ticketRef}
                                        </span>
                                    </p>
                                    <Button onClick={() => setSubmitted(false)}>
                                        Submit Another Ticket
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <>
                                <div className="mb-10 text-center">
                                    <h2 className="mb-3 text-2xl font-bold md:text-3xl">
                                        Submit a Support Ticket
                                    </h2>
                                    <p className="text-muted-foreground">
                                        Fill out the form below and we'll get back to you
                                        as soon as possible.
                                    </p>
                                </div>

                                <Card className="border-2">
                                    <CardHeader>
                                        <CardTitle className="text-lg">
                                            Ticket Details
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <form
                                            onSubmit={handleSubmit}
                                            className="space-y-6"
                                        >
                                            {/* Contact Information */}
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="name">
                                                        Full Name{' '}
                                                        <span className="text-destructive">
                                                            *
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        id="name"
                                                        type="text"
                                                        placeholder="John Doe"
                                                        value={data.name}
                                                        onChange={(e) =>
                                                            setData(
                                                                'name',
                                                                e.target.value
                                                            )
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
                                                        <span className="text-destructive">
                                                            *
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        placeholder="john@example.com"
                                                        value={data.email}
                                                        onChange={(e) =>
                                                            setData(
                                                                'email',
                                                                e.target.value
                                                            )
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

                                            {/* Issue Type and Priority */}
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="issue_type">
                                                        Issue Type{' '}
                                                        <span className="text-destructive">
                                                            *
                                                        </span>
                                                    </Label>
                                                    <Select
                                                        value={data.issue_type}
                                                        onValueChange={(value) =>
                                                            setData('issue_type', value)
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            id="issue_type"
                                                            className={
                                                                errors.issue_type
                                                                    ? 'border-destructive'
                                                                    : ''
                                                            }
                                                        >
                                                            <SelectValue placeholder="Select issue type" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {issueTypes.map((type) => (
                                                                <SelectItem
                                                                    key={type.value}
                                                                    value={type.value}
                                                                >
                                                                    <span className="flex items-center gap-2">
                                                                        <type.icon className="h-4 w-4" />
                                                                        {type.label}
                                                                    </span>
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    {errors.issue_type && (
                                                        <p className="text-sm text-destructive">
                                                            {errors.issue_type}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="priority">
                                                        Priority{' '}
                                                        <span className="text-destructive">
                                                            *
                                                        </span>
                                                    </Label>
                                                    <Select
                                                        value={data.priority}
                                                        onValueChange={(value) =>
                                                            setData('priority', value)
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            id="priority"
                                                            className={
                                                                errors.priority
                                                                    ? 'border-destructive'
                                                                    : ''
                                                            }
                                                        >
                                                            <SelectValue placeholder="Select priority" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {priorityLevels.map((level) => (
                                                                <SelectItem
                                                                    key={level.value}
                                                                    value={level.value}
                                                                >
                                                                    <span
                                                                        className={
                                                                            level.color
                                                                        }
                                                                    >
                                                                        {level.label}
                                                                    </span>
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    {errors.priority && (
                                                        <p className="text-sm text-destructive">
                                                            {errors.priority}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Subject and Order ID */}
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="subject">
                                                        Subject{' '}
                                                        <span className="text-destructive">
                                                            *
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        id="subject"
                                                        type="text"
                                                        placeholder="Brief description of your issue"
                                                        value={data.subject}
                                                        onChange={(e) =>
                                                            setData(
                                                                'subject',
                                                                e.target.value
                                                            )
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
                                                <div className="space-y-2">
                                                    <Label htmlFor="order_id">
                                                        Order ID{' '}
                                                        <span className="text-muted-foreground">
                                                            (optional)
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        id="order_id"
                                                        type="text"
                                                        placeholder="e.g., ORD-12345"
                                                        value={data.order_id}
                                                        onChange={(e) =>
                                                            setData(
                                                                'order_id',
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            {/* Message */}
                                            <div className="space-y-2">
                                                <Label htmlFor="message">
                                                    Message{' '}
                                                    <span className="text-destructive">
                                                        *
                                                    </span>
                                                </Label>
                                                <Textarea
                                                    id="message"
                                                    placeholder="Please describe your issue in detail. Include any relevant information that might help us resolve your request faster..."
                                                    rows={6}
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

                                            {/* Submit */}
                                            <div className="flex items-center justify-between border-t pt-6">
                                                <p className="text-sm text-muted-foreground">
                                                    <Clock className="mr-1 inline h-4 w-4" />
                                                    Average response time: 24 hours
                                                </p>
                                                <Button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="gap-2"
                                                >
                                                    <Send className="h-4 w-4" />
                                                    Submit Ticket
                                                </Button>
                                            </div>
                                        </form>
                                    </CardContent>
                                </Card>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* Office Location */}
            <section className="border-t bg-muted/30 py-10">
                <div className="container">
                    <div className="mx-auto max-w-3xl">
                        <Card className="border-2">
                            <CardContent className="p-6">
                                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                                            <MapPin className="h-6 w-6 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="mb-1 font-semibold">
                                                Corporate Office
                                            </h3>
                                            <p className="text-muted-foreground">
                                                123 Market Street, Suite 400
                                                <br />
                                                San Francisco, CA 94105
                                                <br />
                                                United States
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <a
                                            href="mailto:support@devmarket.com"
                                            className="flex items-center gap-2 text-sm hover:text-primary"
                                        >
                                            <Mail className="h-4 w-4" />
                                            support@devmarket.com
                                        </a>
                                        <a
                                            href="tel:+15551234567"
                                            className="flex items-center gap-2 text-sm hover:text-primary"
                                        >
                                            <Phone className="h-4 w-4" />
                                            +1 (555) 123-4567
                                        </a>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
