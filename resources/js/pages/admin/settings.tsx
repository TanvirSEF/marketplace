import GtmSettings from '@/components/admin/gtm-settings';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle,
    Code,
    CreditCard,
    Mail,
    RefreshCw,
    Save,
    Shield,
    Terminal,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Admin',
        href: '/admin/dashboard',
    },
    {
        title: 'Settings',
        href: '/admin/settings',
    },
];

interface SmtpSettings {
    host: string;
    port: number;
    username: string;
    password?: string;
    encryption: string;
    from_address: string;
    from_name: string;
}

interface PaymentSettings {
    stripe_mode: 'live' | 'test';
    stripe_enabled: boolean;
    // Stripe Live keys
    stripe_live_public_key: string;
    stripe_live_secret_key: string;
    stripe_live_webhook_secret: string;
    // Stripe Test keys
    stripe_test_public_key: string;
    stripe_test_secret_key: string;
    stripe_test_webhook_secret: string;
    // Legacy keys (for backward compatibility)
    stripe_public_key: string;
    stripe_secret_key: string;
    stripe_webhook_secret: string;
    currency: string;
    platform_fee_percent: number;
    // Wompi settings
    wompi_enabled: boolean;
    wompi_mode: 'test' | 'production';
    wompi_public_key: string;
    wompi_private_key: string;
    wompi_webhook_secret: string;
}

interface SettingsProps {
    settings: {
        smtp: SmtpSettings;
        payment: PaymentSettings;
    };
    gtm_container_id?: string;
}

export default function AdminSettings({
    settings,
    gtm_container_id = '',
}: SettingsProps) {
    const [smtpForm, setSmtpForm] = useState<SmtpSettings>({
        ...settings.smtp,
        password: '',
    });
    const [paymentForm, setPaymentForm] = useState(settings.payment);
    const [isSaving, setIsSaving] = useState(false);
    const [isTesting, setIsTesting] = useState(false);
    const [message, setMessage] = useState<{
        type: 'success' | 'error';
        text: string;
    } | null>(null);

    const handleSmtpSave = async () => {
        setIsSaving(true);
        setMessage(null);

        try {
            const response = await fetch('/api/admin/settings/smtp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
                body: JSON.stringify(smtpForm),
            });

            const data = await response.json();

            if (data.success) {
                setMessage({ type: 'success', text: data.message });
            } else {
                setMessage({ type: 'error', text: data.message });
            }
        } catch {
            setMessage({
                type: 'error',
                text: 'Failed to save SMTP settings.',
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handlePaymentSave = async () => {
        setIsSaving(true);
        setMessage(null);

        try {
            const response = await fetch('/api/admin/settings/payment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
                body: JSON.stringify(paymentForm),
            });

            const data = await response.json();

            if (data.success) {
                setMessage({ type: 'success', text: data.message });
            } else {
                setMessage({ type: 'error', text: data.message });
            }
        } catch {
            setMessage({
                type: 'error',
                text: 'Failed to save payment settings.',
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleTestSmtp = async () => {
        setIsTesting(true);
        setMessage(null);

        try {
            const response = await fetch('/api/admin/settings/smtp/test', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
            });

            const data = await response.json();

            if (data.success) {
                setMessage({ type: 'success', text: data.message });
            } else {
                setMessage({ type: 'error', text: data.message });
            }
        } catch {
            setMessage({
                type: 'error',
                text: 'Failed to test SMTP connection.',
            });
        } finally {
            setIsTesting(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Settings" />

            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-foreground">
                        Platform Settings
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Configure SMTP and payment gateway settings for your
                        marketplace.
                    </p>
                </div>

                {/* Message Alert */}
                {message && (
                    <div
                        className={`mb-6 rounded-lg border p-4 ${
                            message.type === 'success'
                                ? 'border-green-200 bg-green-50 text-green-800'
                                : 'border-red-200 bg-red-50 text-red-800'
                        }`}
                    >
                        <div className="flex items-center gap-2">
                            {message.type === 'success' ? (
                                <CheckCircle className="h-5 w-5" />
                            ) : (
                                <Shield className="h-5 w-5" />
                            )}
                            <span>{message.text}</span>
                        </div>
                    </div>
                )}

                <Tabs defaultValue="smtp" className="space-y-6">
                    <TabsList className="grid w-full max-w-lg grid-cols-3">
                        <TabsTrigger
                            value="smtp"
                            className="flex items-center gap-2"
                        >
                            <Mail className="h-4 w-4" />
                            SMTP Settings
                        </TabsTrigger>
                        <TabsTrigger
                            value="payment"
                            className="flex items-center gap-2"
                        >
                            <CreditCard className="h-4 w-4" />
                            Payment Gateways
                        </TabsTrigger>
                        <TabsTrigger
                            value="gtm"
                            className="flex items-center gap-2"
                        >
                            <Code className="h-4 w-4" />
                            GTM
                        </TabsTrigger>
                    </TabsList>

                    {/* SMTP Settings */}
                    <TabsContent value="smtp">
                        <Card>
                            <CardHeader>
                                <CardTitle>SMTP Configuration</CardTitle>
                                <CardDescription>
                                    Configure email server settings for sending
                                    notifications and transactional emails.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="smtp-host">
                                            SMTP Host
                                        </Label>
                                        <Input
                                            id="smtp-host"
                                            placeholder="smtp.example.com"
                                            value={smtpForm.host}
                                            onChange={(e) =>
                                                setSmtpForm({
                                                    ...smtpForm,
                                                    host: e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="smtp-port">Port</Label>
                                        <Input
                                            id="smtp-port"
                                            type="number"
                                            placeholder="587"
                                            value={smtpForm.port}
                                            onChange={(e) =>
                                                setSmtpForm({
                                                    ...smtpForm,
                                                    port:
                                                        parseInt(
                                                            e.target.value,
                                                        ) || 587,
                                                })
                                            }
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="smtp-username">
                                            Username
                                        </Label>
                                        <Input
                                            id="smtp-username"
                                            placeholder="user@example.com"
                                            value={smtpForm.username}
                                            onChange={(e) =>
                                                setSmtpForm({
                                                    ...smtpForm,
                                                    username: e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="smtp-password">
                                            Password
                                        </Label>
                                        <Input
                                            id="smtp-password"
                                            type="password"
                                            placeholder="Leave blank to keep current"
                                            onChange={(e) =>
                                                setSmtpForm({
                                                    ...smtpForm,
                                                    password: e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="smtp-encryption">
                                            Encryption
                                        </Label>
                                        <Select
                                            value={smtpForm.encryption}
                                            onValueChange={(value) =>
                                                setSmtpForm({
                                                    ...smtpForm,
                                                    encryption: value,
                                                })
                                            }
                                        >
                                            <SelectTrigger id="smtp-encryption">
                                                <SelectValue placeholder="Select encryption" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="tls">
                                                    TLS
                                                </SelectItem>
                                                <SelectItem value="ssl">
                                                    SSL
                                                </SelectItem>
                                                <SelectItem value="null">
                                                    None
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="smtp-from-address">
                                            From Address
                                        </Label>
                                        <Input
                                            id="smtp-from-address"
                                            type="email"
                                            placeholder="noreply@example.com"
                                            value={smtpForm.from_address}
                                            onChange={(e) =>
                                                setSmtpForm({
                                                    ...smtpForm,
                                                    from_address:
                                                        e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="smtp-from-name">
                                            From Name
                                        </Label>
                                        <Input
                                            id="smtp-from-name"
                                            placeholder="Dev Market"
                                            value={smtpForm.from_name}
                                            onChange={(e) =>
                                                setSmtpForm({
                                                    ...smtpForm,
                                                    from_name: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <Button
                                        onClick={handleSmtpSave}
                                        disabled={isSaving}
                                        className="bg-primary text-primary-foreground hover:bg-primary/90"
                                    >
                                        <Save className="mr-2 h-4 w-4" />
                                        {isSaving
                                            ? 'Saving...'
                                            : 'Save SMTP Settings'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={handleTestSmtp}
                                        disabled={isTesting}
                                        className="border-accent text-accent hover:bg-accent/10"
                                    >
                                        <RefreshCw
                                            className={`mr-2 h-4 w-4 ${isTesting ? 'animate-spin' : ''}`}
                                        />
                                        {isTesting
                                            ? 'Testing...'
                                            : 'Test Connection'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Payment Settings */}
                    <TabsContent value="payment">
                        {/* Shared Settings */}
                        <div className="mb-6 grid gap-6 md:grid-cols-2">
                            <Card>
                                <CardContent className="pt-6">
                                    <Label
                                        htmlFor="currency"
                                        className="text-sm font-medium text-foreground"
                                    >
                                        Default Currency
                                    </Label>
                                    <Select
                                        value={paymentForm.currency}
                                        onValueChange={(value) =>
                                            setPaymentForm({
                                                ...paymentForm,
                                                currency: value,
                                            })
                                        }
                                    >
                                        <SelectTrigger className="mt-2 w-full rounded-lg border border-gray-300 bg-white shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                                            <SelectValue placeholder="Select currency" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-lg border border-gray-200 bg-white shadow-lg dark:border-slate-600 dark:bg-slate-800">
                                            <SelectItem value="USD">
                                                USD - US Dollar
                                            </SelectItem>
                                            <SelectItem value="EUR">
                                                EUR - Euro
                                            </SelectItem>
                                            <SelectItem value="GBP">
                                                GBP - British Pound
                                            </SelectItem>
                                            <SelectItem value="CAD">
                                                CAD - Canadian Dollar
                                            </SelectItem>
                                            <SelectItem value="AUD">
                                                AUD - Australian Dollar
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <Label
                                        htmlFor="platform-fee"
                                        className="text-sm font-medium text-foreground"
                                    >
                                        Platform Fee (%)
                                    </Label>
                                    <Input
                                        id="platform-fee"
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        value={paymentForm.platform_fee_percent}
                                        onChange={(e) =>
                                            setPaymentForm({
                                                ...paymentForm,
                                                platform_fee_percent:
                                                    parseFloat(
                                                        e.target.value,
                                                    ) || 0,
                                            })
                                        }
                                        className="mt-2 w-full rounded-lg border border-gray-300 bg-white shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                    />
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Percentage fee charged on each
                                        transaction.
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* ====================== STRIPE GATEWAY ====================== */}
                        <Card className="mb-6">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-3 text-2xl font-bold text-foreground">
                                            <span className="h-3 w-3 rounded-full bg-indigo-500"></span>
                                            Stripe
                                        </CardTitle>
                                        <CardDescription className="mt-1 text-base text-muted-foreground">
                                            Configure Stripe payment processing
                                            for credit/debit cards.
                                        </CardDescription>
                                    </div>
                                    {/* Enable/Disable Toggle */}
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={
                                            paymentForm.stripe_enabled
                                        }
                                        onClick={() =>
                                            setPaymentForm({
                                                ...paymentForm,
                                                stripe_enabled:
                                                    !paymentForm.stripe_enabled,
                                            })
                                        }
                                        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:outline-none ${
                                            paymentForm.stripe_enabled
                                                ? 'bg-green-500'
                                                : 'bg-gray-300 dark:bg-slate-600'
                                        }`}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                                                paymentForm.stripe_enabled
                                                    ? 'translate-x-5'
                                                    : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>
                            </CardHeader>

                            {paymentForm.stripe_enabled && (
                                <CardContent className="space-y-6">
                                    {/* Stripe Mode Selection */}
                                    <div className="rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6 dark:border-amber-400 dark:from-amber-900/20 dark:to-orange-900/20">
                                        <div className="flex items-start gap-4">
                                            <AlertCircle className="mt-1 h-6 w-6 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                                            <div className="flex-1">
                                                <h3 className="mb-2 text-lg font-semibold text-amber-900 dark:text-amber-200">
                                                    Stripe Environment
                                                </h3>
                                                <p className="mb-4 text-sm leading-relaxed text-amber-700 dark:text-amber-300">
                                                    Select the Stripe
                                                    environment to use for
                                                    payment processing. Test
                                                    mode is recommended for
                                                    development.
                                                </p>
                                                <Select
                                                    value={
                                                        paymentForm.stripe_mode
                                                    }
                                                    onValueChange={(
                                                        value: 'live' | 'test',
                                                    ) =>
                                                        setPaymentForm({
                                                            ...paymentForm,
                                                            stripe_mode: value,
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                                                        <SelectValue placeholder="Select mode" />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-lg border border-gray-200 bg-white shadow-lg dark:border-slate-600 dark:bg-slate-800">
                                                        <SelectItem value="test">
                                                            <div className="flex items-center gap-3">
                                                                <span className="h-3 w-3 rounded-full bg-green-500"></span>
                                                                <span className="font-medium">
                                                                    Test Mode
                                                                    (Sandbox)
                                                                </span>
                                                                <span className="ml-auto text-xs text-gray-500">
                                                                    Recommended
                                                                </span>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="live">
                                                            <div className="flex items-center gap-3">
                                                                <span className="h-3 w-3 rounded-full bg-red-500"></span>
                                                                <span className="font-medium">
                                                                    Live Mode
                                                                    (Production)
                                                                </span>
                                                                <span className="ml-auto text-xs text-gray-500">
                                                                    Production
                                                                </span>
                                                            </div>
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Live Keys Section */}
                                    <div
                                        className={`rounded-xl border p-6 transition-all duration-300 ${
                                            paymentForm.stripe_mode === 'live'
                                                ? 'border-red-200 bg-gradient-to-r from-red-50/50 to-pink-50/50 dark:border-red-400 dark:from-red-900/20 dark:to-pink-900/20'
                                                : 'border-gray-200 bg-gradient-to-r from-gray-50/50 to-slate-50/50 dark:border-slate-600 dark:from-slate-800/20 dark:to-slate-700/20'
                                        }`}
                                    >
                                        <div className="mb-6 flex items-center gap-3">
                                            <span className="h-3 w-3 rounded-full bg-red-500"></span>
                                            <h4 className="text-lg font-semibold text-foreground">
                                                Live (Production) Keys
                                            </h4>
                                            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-300">
                                                Production
                                            </span>
                                        </div>
                                        <div className="grid gap-5">
                                            <div className="space-y-3">
                                                <Label
                                                    htmlFor="stripe-live-public-key"
                                                    className="text-sm font-medium text-foreground"
                                                >
                                                    Live Public Key
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="stripe-live-public-key"
                                                        placeholder="pk_live_..."
                                                        value={
                                                            paymentForm.stripe_live_public_key
                                                        }
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                stripe_live_public_key:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                    />
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        Starts with{' '}
                                                        <code className="rounded bg-gray-100 px-1 dark:bg-slate-700">
                                                            pk_live_
                                                        </code>
                                                        . Enter a new key to
                                                        update.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <Label
                                                    htmlFor="stripe-live-secret-key"
                                                    className="text-sm font-medium text-foreground"
                                                >
                                                    Live Secret Key
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="stripe-live-secret-key"
                                                        type="password"
                                                        placeholder="sk_live_..."
                                                        value={
                                                            paymentForm.stripe_live_secret_key
                                                        }
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                stripe_live_secret_key:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                    />
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        Starts with{' '}
                                                        <code className="rounded bg-gray-100 px-1 dark:bg-slate-700">
                                                            sk_live_
                                                        </code>
                                                        . Enter a new key to
                                                        update.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <Label
                                                    htmlFor="stripe-live-webhook-secret"
                                                    className="text-sm font-medium text-foreground"
                                                >
                                                    Live Webhook Secret
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="stripe-live-webhook-secret"
                                                        type="password"
                                                        placeholder="whsec_..."
                                                        value={
                                                            paymentForm.stripe_live_webhook_secret
                                                        }
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                stripe_live_webhook_secret:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Test Keys Section */}
                                    <div
                                        className={`rounded-xl border p-6 transition-all duration-300 ${
                                            paymentForm.stripe_mode === 'test'
                                                ? 'border-green-200 bg-gradient-to-r from-green-50/50 to-emerald-50/50 dark:border-green-400 dark:from-green-900/20 dark:to-emerald-900/20'
                                                : 'border-gray-200 bg-gradient-to-r from-gray-50/50 to-slate-50/50 dark:border-slate-600 dark:from-slate-800/20 dark:to-slate-700/20'
                                        }`}
                                    >
                                        <div className="mb-6 flex items-center gap-3">
                                            <span className="h-3 w-3 rounded-full bg-green-500"></span>
                                            <h4 className="text-lg font-semibold text-foreground">
                                                Test (Sandbox) Keys
                                            </h4>
                                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-300">
                                                Sandbox
                                            </span>
                                        </div>
                                        <div className="grid gap-5">
                                            <div className="space-y-3">
                                                <Label
                                                    htmlFor="stripe-test-public-key"
                                                    className="text-sm font-medium text-foreground"
                                                >
                                                    Test Public Key
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="stripe-test-public-key"
                                                        placeholder="pk_test_..."
                                                        value={
                                                            paymentForm.stripe_test_public_key
                                                        }
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                stripe_test_public_key:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                    />
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        Starts with{' '}
                                                        <code className="rounded bg-gray-100 px-1 dark:bg-slate-700">
                                                            pk_test_
                                                        </code>
                                                        . Enter a new key to
                                                        update.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <Label
                                                    htmlFor="stripe-test-secret-key"
                                                    className="text-sm font-medium text-foreground"
                                                >
                                                    Test Secret Key
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="stripe-test-secret-key"
                                                        type="password"
                                                        placeholder="sk_test_..."
                                                        value={
                                                            paymentForm.stripe_test_secret_key
                                                        }
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                stripe_test_secret_key:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                    />
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        Starts with{' '}
                                                        <code className="rounded bg-gray-100 px-1 dark:bg-slate-700">
                                                            sk_test_
                                                        </code>
                                                        . Enter a new key to
                                                        update.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <Label
                                                    htmlFor="stripe-test-webhook-secret"
                                                    className="text-sm font-medium text-foreground"
                                                >
                                                    Test Webhook Secret
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="stripe-test-webhook-secret"
                                                        type="password"
                                                        placeholder="whsec_..."
                                                        value={
                                                            paymentForm.stripe_test_webhook_secret
                                                        }
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                stripe_test_webhook_secret:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 pt-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => {
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    stripe_mode: 'test',
                                                    stripe_live_public_key: '',
                                                    stripe_live_secret_key: '',
                                                    stripe_live_webhook_secret:
                                                        '',
                                                    stripe_test_public_key: '',
                                                    stripe_test_secret_key: '',
                                                    stripe_test_webhook_secret:
                                                        '',
                                                });
                                            }}
                                            className="rounded-lg border-accent px-6 py-2.5 font-medium text-accent transition-all duration-200 hover:bg-accent/10"
                                        >
                                            <Terminal className="mr-2 h-4 w-4" />
                                            Reset Stripe Keys
                                        </Button>
                                    </div>
                                </CardContent>
                            )}

                            {!paymentForm.stripe_enabled && (
                                <CardContent>
                                    <div className="py-6 text-center text-muted-foreground">
                                        <CreditCard className="mx-auto mb-3 h-12 w-12 opacity-30" />
                                        <p className="text-sm">
                                            Stripe gateway is disabled. Enable
                                            the toggle above to configure.
                                        </p>
                                    </div>
                                </CardContent>
                            )}
                        </Card>

                        {/* ====================== WOMPI GATEWAY ====================== */}
                        <Card className="mb-6">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-3 text-2xl font-bold text-foreground">
                                            <span className="h-3 w-3 rounded-full bg-orange-500"></span>
                                            Wompi
                                        </CardTitle>
                                        <CardDescription className="mt-1 text-base text-muted-foreground">
                                            Configure Wompi payment gateway for
                                            Latin America (El Salvador).
                                            Supports credit/debit cards and bank
                                            transfers.
                                        </CardDescription>
                                    </div>
                                    {/* Enable/Disable Toggle */}
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={paymentForm.wompi_enabled}
                                        onClick={() =>
                                            setPaymentForm({
                                                ...paymentForm,
                                                wompi_enabled:
                                                    !paymentForm.wompi_enabled,
                                            })
                                        }
                                        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:outline-none ${
                                            paymentForm.wompi_enabled
                                                ? 'bg-green-500'
                                                : 'bg-gray-300 dark:bg-slate-600'
                                        }`}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                                                paymentForm.wompi_enabled
                                                    ? 'translate-x-5'
                                                    : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>
                            </CardHeader>

                            {paymentForm.wompi_enabled && (
                                <CardContent className="space-y-6">
                                    {/* Wompi Mode Selection */}
                                    <div className="rounded-xl border border-amber-200 bg-gradient-to-r from-orange-50 to-amber-50 p-6 dark:border-amber-400 dark:from-amber-900/20 dark:to-orange-900/20">
                                        <div className="flex items-start gap-4">
                                            <AlertCircle className="mt-1 h-6 w-6 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                                            <div className="flex-1">
                                                <h3 className="mb-2 text-lg font-semibold text-amber-900 dark:text-amber-200">
                                                    Wompi Environment
                                                </h3>
                                                <p className="mb-4 text-sm leading-relaxed text-amber-700 dark:text-amber-300">
                                                    Select the Wompi
                                                    environment. Sandbox mode
                                                    uses test credentials.
                                                    Production mode processes
                                                    real payments.
                                                </p>
                                                <Select
                                                    value={
                                                        paymentForm.wompi_mode
                                                    }
                                                    onValueChange={(
                                                        value:
                                                            | 'test'
                                                            | 'production',
                                                    ) =>
                                                        setPaymentForm({
                                                            ...paymentForm,
                                                            wompi_mode: value,
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                                                        <SelectValue placeholder="Select mode" />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-lg border border-gray-200 bg-white shadow-lg dark:border-slate-600 dark:bg-slate-800">
                                                        <SelectItem value="test">
                                                            <div className="flex items-center gap-3">
                                                                <span className="h-3 w-3 rounded-full bg-green-500"></span>
                                                                <span className="font-medium">
                                                                    Sandbox
                                                                    (Test)
                                                                </span>
                                                                <span className="ml-auto text-xs text-gray-500">
                                                                    Recommended
                                                                </span>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="production">
                                                            <div className="flex items-center gap-3">
                                                                <span className="h-3 w-3 rounded-full bg-red-500"></span>
                                                                <span className="font-medium">
                                                                    Production
                                                                    (Live)
                                                                </span>
                                                                <span className="ml-auto text-xs text-gray-500">
                                                                    Real
                                                                    payments
                                                                </span>
                                                            </div>
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Wompi Credentials */}
                                    <div
                                        className={`rounded-xl border p-6 transition-all duration-300 ${
                                            paymentForm.wompi_mode ===
                                            'production'
                                                ? 'border-red-200 bg-gradient-to-r from-red-50/50 to-orange-50/50 dark:border-red-400 dark:from-red-900/20 dark:to-orange-900/20'
                                                : 'border-green-200 bg-gradient-to-r from-green-50/50 to-emerald-50/50 dark:border-green-400 dark:from-green-900/20 dark:to-emerald-900/20'
                                        }`}
                                    >
                                        <div className="mb-6 flex items-center gap-3">
                                            <span
                                                className={`h-3 w-3 rounded-full ${paymentForm.wompi_mode === 'production' ? 'bg-red-500' : 'bg-green-500'}`}
                                            ></span>
                                            <h4 className="text-lg font-semibold text-foreground">
                                                API Credentials
                                            </h4>
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    paymentForm.wompi_mode ===
                                                    'production'
                                                        ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                                                        : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                                                }`}
                                            >
                                                {paymentForm.wompi_mode ===
                                                'production'
                                                    ? 'Production'
                                                    : 'Sandbox'}
                                            </span>
                                        </div>
                                        <div className="grid gap-5">
                                            <div className="space-y-3">
                                                <Label
                                                    htmlFor="wompi-public-key"
                                                    className="text-sm font-medium text-foreground"
                                                >
                                                    Public Key
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="wompi-public-key"
                                                        placeholder={
                                                            paymentForm.wompi_mode ===
                                                            'production'
                                                                ? 'pub_prod_...'
                                                                : 'pub_test_...'
                                                        }
                                                        value={
                                                            paymentForm.wompi_public_key
                                                        }
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                wompi_public_key:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                    />
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        Used on the frontend for
                                                        tokenization. Starts
                                                        with{' '}
                                                        <code className="rounded bg-gray-100 px-1 dark:bg-slate-700">
                                                            pub_test_
                                                        </code>{' '}
                                                        or{' '}
                                                        <code className="rounded bg-gray-100 px-1 dark:bg-slate-700">
                                                            pub_prod_
                                                        </code>
                                                        .
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <Label
                                                    htmlFor="wompi-private-key"
                                                    className="text-sm font-medium text-foreground"
                                                >
                                                    Private Key
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="wompi-private-key"
                                                        type="password"
                                                        placeholder={
                                                            paymentForm.wompi_mode ===
                                                            'production'
                                                                ? 'prv_prod_...'
                                                                : 'prv_test_...'
                                                        }
                                                        value={
                                                            paymentForm.wompi_private_key
                                                        }
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                wompi_private_key:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                    />
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        Server-side key for
                                                        creating transactions
                                                        and refunds. Starts with{' '}
                                                        <code className="rounded bg-gray-100 px-1 dark:bg-slate-700">
                                                            prv_test_
                                                        </code>{' '}
                                                        or{' '}
                                                        <code className="rounded bg-gray-100 px-1 dark:bg-slate-700">
                                                            prv_prod_
                                                        </code>
                                                        .
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <Label
                                                    htmlFor="wompi-webhook-secret"
                                                    className="text-sm font-medium text-foreground"
                                                >
                                                    Webhook Events Secret
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="wompi-webhook-secret"
                                                        type="password"
                                                        placeholder="Enter your Wompi webhook events key"
                                                        value={
                                                            paymentForm.wompi_webhook_secret
                                                        }
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                wompi_webhook_secret:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 bg-white shadow-sm transition-all focus:border-transparent focus:ring-2 focus:ring-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                    />
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        Used to verify incoming
                                                        webhook signatures from
                                                        Wompi. Found in your
                                                        Wompi Dashboard under
                                                        Events configuration.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Webhook URL Info */}
                                    <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 dark:border-blue-400 dark:from-blue-900/20 dark:to-indigo-900/20">
                                        <h4 className="mb-2 text-sm font-semibold text-blue-900 dark:text-blue-200">
                                            Webhook Configuration
                                        </h4>
                                        <p className="text-xs leading-relaxed text-blue-700 dark:text-blue-300">
                                            Configure the following webhook URL
                                            in your Wompi Dashboard to receive
                                            payment notifications:
                                        </p>
                                        <code className="mt-2 block rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm break-all text-foreground dark:border-blue-500 dark:bg-slate-800">
                                            {window.location.origin}
                                            /webhook/wompi
                                        </code>
                                        <p className="mt-2 text-xs text-blue-700 dark:text-blue-300">
                                            Subscribe to the{' '}
                                            <strong>transaction.updated</strong>{' '}
                                            event in your Wompi Dashboard.
                                        </p>
                                    </div>

                                    <div className="flex gap-3 pt-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => {
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    wompi_mode: 'test',
                                                    wompi_public_key: '',
                                                    wompi_private_key: '',
                                                    wompi_webhook_secret: '',
                                                });
                                            }}
                                            className="rounded-lg border-accent px-6 py-2.5 font-medium text-accent transition-all duration-200 hover:bg-accent/10"
                                        >
                                            <Terminal className="mr-2 h-4 w-4" />
                                            Reset Wompi Keys
                                        </Button>
                                    </div>
                                </CardContent>
                            )}

                            {!paymentForm.wompi_enabled && (
                                <CardContent>
                                    <div className="py-6 text-center text-muted-foreground">
                                        <CreditCard className="mx-auto mb-3 h-12 w-12 opacity-30" />
                                        <p className="text-sm">
                                            Wompi gateway is disabled. Enable
                                            the toggle above to configure.
                                        </p>
                                    </div>
                                </CardContent>
                            )}
                        </Card>

                        {/* Save Button */}
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Button
                                onClick={handlePaymentSave}
                                disabled={isSaving}
                                className="flex-1 rounded-lg bg-primary px-6 py-2.5 font-medium text-primary-foreground shadow-md transition-all duration-200 hover:bg-primary/90 hover:shadow-lg sm:flex-none"
                            >
                                <Save className="mr-2 h-4 w-4" />
                                {isSaving
                                    ? 'Saving...'
                                    : 'Save All Payment Settings'}
                            </Button>
                        </div>
                    </TabsContent>

                    {/* GTM Settings */}
                    <TabsContent value="gtm">
                        <GtmSettings initialGtmId={gtm_container_id} />
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
