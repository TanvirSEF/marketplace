import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Banknote,
    Clock,
    CreditCard,
    DollarSign,
    Settings,
    TrendingUp,
    Wallet,
} from 'lucide-react';

interface PaymentSummary {
    total_earnings: number;
    available_earnings: number;
    pending_earnings: number;
    total_payouts: number;
    currency: string;
    pending_payouts_count: number;
}

interface SellerPaymentsIndexProps {
    summary: PaymentSummary;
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
];

export default function SellerPaymentsIndex({
    summary,
}: SellerPaymentsIndexProps) {
    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency || 'USD',
        }).format(amount / 100);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Payment Management" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Payment Management
                        </h1>
                        <p className="text-muted-foreground">
                            Manage your earnings, withdrawals, and payout
                            settings
                        </p>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Earnings
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatCurrency(
                                    summary.total_earnings,
                                    summary.currency,
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                All time earnings from sales
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Available Earnings
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                {formatCurrency(
                                    summary.available_earnings,
                                    summary.currency,
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Ready for withdrawal
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pending Earnings
                            </CardTitle>
                            <Clock className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                                {formatCurrency(
                                    summary.pending_earnings,
                                    summary.currency,
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Being processed
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Withdrawn
                            </CardTitle>
                            <Banknote className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {formatCurrency(
                                    summary.total_payouts,
                                    summary.currency,
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Successfully withdrawn
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="group cursor-pointer transition-all hover:border-primary">
                        <Link href="/seller/payments/transactions">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <CreditCard className="h-5 w-5" />
                                        Transactions
                                    </CardTitle>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                                </div>
                                <CardDescription>
                                    View your complete transaction history
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    Track all sales, refunds, and payouts in one
                                    place. Filter by date, type, and status.
                                </p>
                            </CardContent>
                        </Link>
                    </Card>

                    <Card className="group cursor-pointer transition-all hover:border-primary">
                        <Link href="/seller/payments/payouts">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <Wallet className="h-5 w-5" />
                                        Withdrawals
                                    </CardTitle>
                                    <div className="flex items-center gap-2">
                                        {summary.pending_payouts_count > 0 && (
                                            <Badge variant="secondary">
                                                {summary.pending_payouts_count}{' '}
                                                pending
                                            </Badge>
                                        )}
                                        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                                    </div>
                                </div>
                                <CardDescription>
                                    Request and track withdrawals
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    Withdraw your earnings to your bank account
                                    or PayPal. Track the status of your
                                    requests.
                                </p>
                            </CardContent>
                        </Link>
                    </Card>

                    <Card className="group cursor-pointer transition-all hover:border-primary">
                        <Link href="/seller/payments/settings">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <Settings className="h-5 w-5" />
                                        Payout Settings
                                    </CardTitle>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                                </div>
                                <CardDescription>
                                    Configure your payout preferences
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    Set up your bank account, PayPal, or Stripe.
                                    Configure payout schedule and tax
                                    information.
                                </p>
                            </CardContent>
                        </Link>
                    </Card>
                </div>

                {/* Getting Started Guide */}
                <Card>
                    <CardHeader>
                        <CardTitle>Getting Started with Payments</CardTitle>
                        <CardDescription>
                            Follow these steps to start receiving payouts
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex gap-4">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    1
                                </div>
                                <div>
                                    <h4 className="font-medium">
                                        Configure Payout Method
                                    </h4>
                                    <p className="text-sm text-muted-foreground">
                                        Set up your bank account, PayPal, or
                                        Stripe to receive payments.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    2
                                </div>
                                <div>
                                    <h4 className="font-medium">Make Sales</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Upload and sell your digital products.
                                        Earnings are tracked automatically.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    3
                                </div>
                                <div>
                                    <h4 className="font-medium">
                                        Request Withdrawal
                                    </h4>
                                    <p className="text-sm text-muted-foreground">
                                        Once your earnings reach the minimum,
                                        request a withdrawal to receive your
                                        earnings.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
