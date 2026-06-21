import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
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
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Building2,
    CheckCircle2,
    CreditCard,
    DollarSign,
    Info,
    Loader2,
    Save,
    Shield,
    Wallet,
} from 'lucide-react';

interface PayoutSettings {
    payout_method: 'bank_transfer' | 'paypal' | 'stripe' | null;
    minimum_payout_amount: number;
    payout_schedule: 'manual' | 'weekly' | 'monthly';
    bank_account_name?: string;
    bank_name?: string;
    bank_account_number?: string;
    bank_routing_number?: string;
    bank_swift_code?: string;
    bank_country?: string;
    paypal_email?: string;
    stripe_account_id?: string;
    tax_id?: string;
    tax_country?: string;
}

interface SellerPayoutSettingsPageProps {
    settings: PayoutSettings;
    verificationStatus: {
        is_verified: boolean;
        pending_verification: boolean;
        verification_message?: string;
    };
    availableMethods: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Seller Dashboard',
        href: '/seller/dashboard',
    },
    {
        title: 'Payments',
        href: '/seller/payments',
    },
    {
        title: 'Payout Settings',
        href: '/seller/payments/settings',
    },
];

export default function SellerPayoutSettings({
    settings,
    verificationStatus,
    availableMethods,
}: SellerPayoutSettingsPageProps) {
    const { data, setData, put, processing, errors } = useForm({
        payout_method: settings.payout_method || 'bank_transfer',
        minimum_payout_amount: settings.minimum_payout_amount || 50,
        payout_schedule: settings.payout_schedule || 'manual',
        bank_account_name: settings.bank_account_name || '',
        bank_name: settings.bank_name || '',
        bank_account_number: settings.bank_account_number || '',
        bank_routing_number: settings.bank_routing_number || '',
        bank_swift_code: settings.bank_swift_code || '',
        bank_country: settings.bank_country || '',
        paypal_email: settings.paypal_email || '',
        tax_id: settings.tax_id || '',
        tax_country: settings.tax_country || '',
    });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put('/api/seller/payments/settings', {
            preserveScroll: true,
        });
    };

    const renderBankTransferFields = () => (
        <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="bank_account_name">
                        Account Holder Name
                    </Label>
                    <Input
                        id="bank_account_name"
                        placeholder="John Doe"
                        value={data.bank_account_name}
                        onChange={(e) =>
                            setData('bank_account_name', e.target.value)
                        }
                    />
                    {errors.bank_account_name && (
                        <p className="text-sm text-destructive">
                            {errors.bank_account_name}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="bank_name">Bank Name</Label>
                    <Input
                        id="bank_name"
                        placeholder="Chase Bank"
                        value={data.bank_name}
                        onChange={(e) => setData('bank_name', e.target.value)}
                    />
                    {errors.bank_name && (
                        <p className="text-sm text-destructive">
                            {errors.bank_name}
                        </p>
                    )}
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="bank_account_number">Account Number</Label>
                    <Input
                        id="bank_account_number"
                        placeholder="1234567890"
                        type="password"
                        value={data.bank_account_number}
                        onChange={(e) =>
                            setData('bank_account_number', e.target.value)
                        }
                    />
                    <p className="text-xs text-muted-foreground">
                        Your account number is encrypted and secure
                    </p>
                    {errors.bank_account_number && (
                        <p className="text-sm text-destructive">
                            {errors.bank_account_number}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="bank_routing_number">Routing Number</Label>
                    <Input
                        id="bank_routing_number"
                        placeholder="021000021"
                        value={data.bank_routing_number}
                        onChange={(e) =>
                            setData('bank_routing_number', e.target.value)
                        }
                    />
                    {errors.bank_routing_number && (
                        <p className="text-sm text-destructive">
                            {errors.bank_routing_number}
                        </p>
                    )}
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="bank_swift_code">SWIFT/BIC Code</Label>
                    <Input
                        id="bank_swift_code"
                        placeholder="CHASUS33"
                        value={data.bank_swift_code}
                        onChange={(e) =>
                            setData('bank_swift_code', e.target.value)
                        }
                    />
                    <p className="text-xs text-muted-foreground">
                        Required for international transfers
                    </p>
                    {errors.bank_swift_code && (
                        <p className="text-sm text-destructive">
                            {errors.bank_swift_code}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="bank_country">Country</Label>
                    <Select
                        value={data.bank_country}
                        onValueChange={(value) =>
                            setData('bank_country', value)
                        }
                    >
                        <SelectTrigger id="bank_country">
                            <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="US">United States</SelectItem>
                            <SelectItem value="GB">United Kingdom</SelectItem>
                            <SelectItem value="CA">Canada</SelectItem>
                            <SelectItem value="AU">Australia</SelectItem>
                            <SelectItem value="DE">Germany</SelectItem>
                            <SelectItem value="FR">France</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                    {errors.bank_country && (
                        <p className="text-sm text-destructive">
                            {errors.bank_country}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );

    const renderPayPalFields = () => (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="paypal_email">PayPal Email Address</Label>
                <Input
                    id="paypal_email"
                    type="email"
                    placeholder="your@email.com"
                    value={data.paypal_email}
                    onChange={(e) => setData('paypal_email', e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                    Payouts will be sent to this PayPal account
                </p>
                {errors.paypal_email && (
                    <p className="text-sm text-destructive">
                        {errors.paypal_email}
                    </p>
                )}
            </div>
        </div>
    );

    const renderStripeFields = () => (
        <div className="space-y-4">
            <Alert>
                <CreditCard className="h-4 w-4" />
                <AlertTitle>Stripe Connect</AlertTitle>
                <AlertDescription>
                    Connect your Stripe account to receive payouts directly to
                    your bank account through Stripe.
                </AlertDescription>
            </Alert>

            {!settings.stripe_account_id ? (
                <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    asChild
                >
                    <Link href="/seller/payments/stripe/connect">
                        <CreditCard className="mr-2 h-4 w-4" />
                        Connect Stripe Account
                    </Link>
                </Button>
            ) : (
                <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950">
                    <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                    <div>
                        <p className="font-medium text-green-800 dark:text-green-200">
                            Stripe Account Connected
                        </p>
                        <p className="text-sm text-green-600 dark:text-green-400">
                            Your Stripe account is ready to receive payouts
                        </p>
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Payout Settings" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Payout Settings
                        </h1>
                        <p className="text-muted-foreground">
                            Configure how you receive your earnings
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/seller/payments/transactions">
                            <Wallet className="mr-2 h-4 w-4" />
                            View Transactions
                        </Link>
                    </Button>
                </div>

                {/* Verification Status Alert */}
                {verificationStatus.pending_verification && (
                    <Alert className="border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertTitle className="text-yellow-800 dark:text-yellow-200">
                            Verification Pending
                        </AlertTitle>
                        <AlertDescription className="text-yellow-700 dark:text-yellow-300">
                            {verificationStatus.verification_message ||
                                'Your payout settings are being verified. This usually takes 1-2 business days.'}
                        </AlertDescription>
                    </Alert>
                )}

                {!verificationStatus.is_verified &&
                    !verificationStatus.pending_verification && (
                        <Alert className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
                            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                            <AlertTitle className="text-red-800 dark:text-red-200">
                                Verification Required
                            </AlertTitle>
                            <AlertDescription className="text-red-700 dark:text-red-300">
                                Please complete your payout settings to receive
                                payments. Your earnings will be held until
                                verification is complete.
                            </AlertDescription>
                        </Alert>
                    )}

                {/* Tabs Navigation */}
                <Tabs defaultValue="settings" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:grid-cols-3">
                        <TabsTrigger value="transactions" asChild>
                            <Link href="/seller/payments/transactions">
                                Transactions
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="payouts" asChild>
                            <Link href="/seller/payments/payouts">Payouts</Link>
                        </TabsTrigger>
                        <TabsTrigger value="settings">Settings</TabsTrigger>
                    </TabsList>

                    <TabsContent value="settings" className="mt-6">
                        <form onSubmit={onSubmit} className="space-y-6">
                            {/* Payout Method Selection */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Wallet className="h-5 w-5" />
                                        Payout Method
                                    </CardTitle>
                                    <CardDescription>
                                        Choose how you want to receive your
                                        earnings
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid gap-4 sm:grid-cols-3">
                                        {availableMethods.includes(
                                            'bank_transfer',
                                        ) && (
                                            <div
                                                className={`cursor-pointer rounded-lg border-2 p-4 transition-all ${
                                                    data.payout_method ===
                                                    'bank_transfer'
                                                        ? 'border-primary bg-primary/5'
                                                        : 'border-muted hover:border-muted-foreground/50'
                                                }`}
                                                onClick={() =>
                                                    setData(
                                                        'payout_method',
                                                        'bank_transfer',
                                                    )
                                                }
                                            >
                                                <div className="mb-2 flex items-center gap-2">
                                                    <Building2 className="h-5 w-5" />
                                                    <span className="font-medium">
                                                        Bank Transfer
                                                    </span>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    Direct deposit to your bank
                                                    account
                                                </p>
                                            </div>
                                        )}

                                        {availableMethods.includes(
                                            'paypal',
                                        ) && (
                                            <div
                                                className={`cursor-pointer rounded-lg border-2 p-4 transition-all ${
                                                    data.payout_method ===
                                                    'paypal'
                                                        ? 'border-primary bg-primary/5'
                                                        : 'border-muted hover:border-muted-foreground/50'
                                                }`}
                                                onClick={() =>
                                                    setData(
                                                        'payout_method',
                                                        'paypal',
                                                    )
                                                }
                                            >
                                                <div className="mb-2 flex items-center gap-2">
                                                    <DollarSign className="h-5 w-5" />
                                                    <span className="font-medium">
                                                        PayPal
                                                    </span>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    Fast payouts via PayPal
                                                </p>
                                            </div>
                                        )}

                                        {availableMethods.includes(
                                            'stripe',
                                        ) && (
                                            <div
                                                className={`cursor-pointer rounded-lg border-2 p-4 transition-all ${
                                                    data.payout_method ===
                                                    'stripe'
                                                        ? 'border-primary bg-primary/5'
                                                        : 'border-muted hover:border-muted-foreground/50'
                                                }`}
                                                onClick={() =>
                                                    setData(
                                                        'payout_method',
                                                        'stripe',
                                                    )
                                                }
                                            >
                                                <div className="mb-2 flex items-center gap-2">
                                                    <CreditCard className="h-5 w-5" />
                                                    <span className="font-medium">
                                                        Stripe
                                                    </span>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    Connect via Stripe
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {errors.payout_method && (
                                        <p className="text-sm text-destructive">
                                            {errors.payout_method}
                                        </p>
                                    )}

                                    <Separator />

                                    {/* Method-specific fields */}
                                    {data.payout_method === 'bank_transfer' &&
                                        renderBankTransferFields()}
                                    {data.payout_method === 'paypal' &&
                                        renderPayPalFields()}
                                    {data.payout_method === 'stripe' &&
                                        renderStripeFields()}
                                </CardContent>
                            </Card>

                            {/* Payout Schedule */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <DollarSign className="h-5 w-5" />
                                        Payout Schedule
                                    </CardTitle>
                                    <CardDescription>
                                        Configure when you receive payouts
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="payout_schedule">
                                            Payout Frequency
                                        </Label>
                                        <Select
                                            value={data.payout_schedule}
                                            onValueChange={(value) =>
                                                setData(
                                                    'payout_schedule',
                                                    value as
                                                        | 'manual'
                                                        | 'weekly'
                                                        | 'monthly',
                                                )
                                            }
                                        >
                                            <SelectTrigger id="payout_schedule">
                                                <SelectValue placeholder="Select frequency" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="manual">
                                                    Manual - On Request
                                                </SelectItem>
                                                <SelectItem value="weekly">
                                                    Weekly - Every Monday
                                                </SelectItem>
                                                <SelectItem value="monthly">
                                                    Monthly - 1st of each month
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <p className="text-xs text-muted-foreground">
                                            Choose how often you want to receive
                                            payouts
                                        </p>
                                        {errors.payout_schedule && (
                                            <p className="text-sm text-destructive">
                                                {errors.payout_schedule}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="minimum_payout_amount">
                                            Minimum Payout Amount
                                        </Label>
                                        <div className="relative">
                                            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                                                $
                                            </span>
                                            <Input
                                                id="minimum_payout_amount"
                                                type="number"
                                                className="pl-8"
                                                min={10}
                                                step={10}
                                                value={
                                                    data.minimum_payout_amount
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        'minimum_payout_amount',
                                                        parseFloat(
                                                            e.target.value,
                                                        ) || 10,
                                                    )
                                                }
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Payouts will only be processed when
                                            your earnings reach this amount
                                            (min: $10)
                                        </p>
                                        {errors.minimum_payout_amount && (
                                            <p className="text-sm text-destructive">
                                                {errors.minimum_payout_amount}
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Tax Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Shield className="h-5 w-5" />
                                        Tax Information
                                    </CardTitle>
                                    <CardDescription>
                                        Provide tax details for compliance
                                        purposes
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <Alert>
                                        <Info className="h-4 w-4" />
                                        <AlertTitle>Important</AlertTitle>
                                        <AlertDescription>
                                            Tax information may be required for
                                            payouts above certain thresholds.
                                            Consult a tax professional for
                                            guidance.
                                        </AlertDescription>
                                    </Alert>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="tax_country">
                                                Tax Country
                                            </Label>
                                            <Select
                                                value={data.tax_country}
                                                onValueChange={(value) =>
                                                    setData(
                                                        'tax_country',
                                                        value,
                                                    )
                                                }
                                            >
                                                <SelectTrigger id="tax_country">
                                                    <SelectValue placeholder="Select country" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="US">
                                                        United States
                                                    </SelectItem>
                                                    <SelectItem value="GB">
                                                        United Kingdom
                                                    </SelectItem>
                                                    <SelectItem value="CA">
                                                        Canada
                                                    </SelectItem>
                                                    <SelectItem value="AU">
                                                        Australia
                                                    </SelectItem>
                                                    <SelectItem value="other">
                                                        Other
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {errors.tax_country && (
                                                <p className="text-sm text-destructive">
                                                    {errors.tax_country}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="tax_id">
                                                Tax ID / VAT Number
                                            </Label>
                                            <Input
                                                id="tax_id"
                                                placeholder="XX-XXXXXXX"
                                                value={data.tax_id}
                                                onChange={(e) =>
                                                    setData(
                                                        'tax_id',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Optional for most sellers
                                            </p>
                                            {errors.tax_id && (
                                                <p className="text-sm text-destructive">
                                                    {errors.tax_id}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter className="flex justify-end border-t px-6 py-4">
                                    <Button type="submit" disabled={processing}>
                                        {processing ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="mr-2 h-4 w-4" />
                                                Save Settings
                                            </>
                                        )}
                                    </Button>
                                </CardFooter>
                            </Card>
                        </form>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
