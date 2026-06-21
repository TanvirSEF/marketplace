import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { format } from 'date-fns';
import {
    ArrowDownLeft,
    ArrowUpRight,
    Calendar,
    DollarSign,
    TrendingUp,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';

interface Transaction {
    id: number;
    type: 'sale' | 'refund' | 'payout' | 'adjustment';
    amount: number;
    currency: string;
    status: 'completed' | 'pending' | 'failed' | 'cancelled';
    description: string;
    reference_type: string;
    reference_id: number;
    order_number?: string;
    product_title?: string;
    created_at: string;
    processed_at: string | null;
}

interface TransactionSummary {
    total_earnings: number;
    available_earnings: number;
    pending_earnings: number;
    total_payouts: number;
    currency: string;
}

interface SellerTransactionsPageProps {
    transactions: {
        data: Transaction[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: {
            first: string | null;
            last: string | null;
            prev: string | null;
            next: string | null;
        };
    };
    summary: TransactionSummary;
    filters: {
        type?: string;
        status?: string;
        period?: string;
    };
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
        title: 'Transactions',
        href: '/seller/payments/transactions',
    },
];

const typeConfig = {
    sale: {
        label: 'Sale',
        icon: ArrowDownLeft,
        color: 'text-green-600 dark:text-green-400',
        bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    refund: {
        label: 'Refund',
        icon: ArrowUpRight,
        color: 'text-red-600 dark:text-red-400',
        bgColor: 'bg-red-100 dark:bg-red-900/30',
    },
    payout: {
        label: 'Payout',
        icon: Wallet,
        color: 'text-blue-600 dark:text-blue-400',
        bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    adjustment: {
        label: 'Adjustment',
        icon: DollarSign,
        color: 'text-yellow-600 dark:text-yellow-400',
        bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
    },
};

const statusConfig = {
    completed: {
        label: 'Completed',
        variant: 'default' as const,
    },
    pending: {
        label: 'Pending',
        variant: 'secondary' as const,
    },
    failed: {
        label: 'Failed',
        variant: 'destructive' as const,
    },
    cancelled: {
        label: 'Cancelled',
        variant: 'outline' as const,
    },
};

export default function SellerTransactions({
    transactions,
    summary,
    filters,
}: SellerTransactionsPageProps) {
    const [typeFilter, setTypeFilter] = useState(filters.type || 'all');
    const [periodFilter, setPeriodFilter] = useState(filters.period || '30');

    const handleTypeFilterChange = (value: string) => {
        setTypeFilter(value);
        router.get(
            '/seller/payments/transactions',
            {
                type: value !== 'all' ? value : undefined,
                period: periodFilter !== 'all' ? periodFilter : undefined,
            },
            { preserveState: true },
        );
    };

    const handlePeriodFilterChange = (value: string) => {
        setPeriodFilter(value);
        router.get(
            '/seller/payments/transactions',
            {
                type: typeFilter !== 'all' ? typeFilter : undefined,
                period: value !== 'all' ? value : undefined,
            },
            { preserveState: true },
        );
    };

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency || 'USD',
        }).format(amount / 100);
    };

    const getAmountDisplay = (transaction: Transaction) => {
        const isCredit =
            transaction.type === 'sale' || transaction.type === 'adjustment';
        const prefix = isCredit ? '+' : '-';
        const colorClass = isCredit
            ? 'text-green-600 dark:text-green-400'
            : 'text-red-600 dark:text-red-400';

        return (
            <span className={`font-medium ${colorClass}`}>
                {prefix}
                {formatCurrency(transaction.amount, transaction.currency)}
            </span>
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transaction History" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Transaction History
                        </h1>
                        <p className="text-muted-foreground">
                            View your earnings, payouts, and transaction details
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/seller/payments">
                                <Wallet className="mr-2 h-4 w-4" />
                                Payment Overview
                            </Link>
                        </Button>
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
                                All time earnings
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
                            <Calendar className="h-4 w-4 text-yellow-600" />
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
                                Total Payouts
                            </CardTitle>
                            <Wallet className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {formatCurrency(
                                    summary.total_payouts,
                                    summary.currency,
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Withdrawn to date
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Tabs Navigation */}
                <Tabs defaultValue="transactions" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:grid-cols-3">
                        <TabsTrigger value="transactions" asChild>
                            <Link href="/seller/payments/transactions">
                                Transactions
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="payouts" asChild>
                            <Link href="/seller/payments/payouts">Payouts</Link>
                        </TabsTrigger>
                        <TabsTrigger value="settings" asChild>
                            <Link href="/seller/payments/settings">
                                Settings
                            </Link>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="transactions" className="mt-6">
                        {/* Filters */}
                        <Card className="mb-6">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Filters
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col gap-4 sm:flex-row">
                                    <Select
                                        value={typeFilter}
                                        onValueChange={handleTypeFilterChange}
                                    >
                                        <SelectTrigger className="w-full sm:w-48">
                                            <SelectValue placeholder="Transaction Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Types
                                            </SelectItem>
                                            <SelectItem value="sale">
                                                Sales
                                            </SelectItem>
                                            <SelectItem value="refund">
                                                Refunds
                                            </SelectItem>
                                            <SelectItem value="payout">
                                                Payouts
                                            </SelectItem>
                                            <SelectItem value="adjustment">
                                                Adjustments
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={periodFilter}
                                        onValueChange={handlePeriodFilterChange}
                                    >
                                        <SelectTrigger className="w-full sm:w-48">
                                            <SelectValue placeholder="Time Period" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Time
                                            </SelectItem>
                                            <SelectItem value="7">
                                                Last 7 Days
                                            </SelectItem>
                                            <SelectItem value="30">
                                                Last 30 Days
                                            </SelectItem>
                                            <SelectItem value="90">
                                                Last 90 Days
                                            </SelectItem>
                                            <SelectItem value="365">
                                                Last Year
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Transactions Table */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Transaction History</CardTitle>
                                <CardDescription>
                                    {transactions?.total ?? 0} transaction
                                    {(transactions?.total ?? 0) !== 1
                                        ? 's'
                                        : ''}{' '}
                                    found
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {!transactions?.data?.length ? (
                                    <div className="flex flex-col items-center justify-center py-12">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                                            <DollarSign className="h-8 w-8 text-muted-foreground" />
                                        </div>
                                        <h3 className="mt-4 text-lg font-semibold">
                                            No transactions yet
                                        </h3>
                                        <p className="mt-2 text-center text-sm text-muted-foreground">
                                            Your transaction history will appear
                                            here once you make sales
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        {/* Desktop Table */}
                                        <div className="hidden md:block">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>
                                                            Type
                                                        </TableHead>
                                                        <TableHead>
                                                            Description
                                                        </TableHead>
                                                        <TableHead>
                                                            Date
                                                        </TableHead>
                                                        <TableHead>
                                                            Status
                                                        </TableHead>
                                                        <TableHead className="text-right">
                                                            Amount
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {transactions.data.map(
                                                        (transaction) => {
                                                            const config =
                                                                typeConfig[
                                                                    transaction
                                                                        .type
                                                                ];
                                                            const Icon =
                                                                config.icon;

                                                            return (
                                                                <TableRow
                                                                    key={
                                                                        transaction.id
                                                                    }
                                                                >
                                                                    <TableCell>
                                                                        <div className="flex items-center gap-2">
                                                                            <div
                                                                                className={`flex h-8 w-8 items-center justify-center rounded-full ${config.bgColor}`}
                                                                            >
                                                                                <Icon
                                                                                    className={`h-4 w-4 ${config.color}`}
                                                                                />
                                                                            </div>
                                                                            <span className="font-medium">
                                                                                {
                                                                                    config.label
                                                                                }
                                                                            </span>
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <div>
                                                                            <p className="font-medium">
                                                                                {
                                                                                    transaction.description
                                                                                }
                                                                            </p>
                                                                            {transaction.order_number && (
                                                                                <p className="text-xs text-muted-foreground">
                                                                                    Order:{' '}
                                                                                    {
                                                                                        transaction.order_number
                                                                                    }
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <div>
                                                                            <p className="text-sm">
                                                                                {format(
                                                                                    new Date(
                                                                                        transaction.created_at,
                                                                                    ),
                                                                                    'MMM dd, yyyy',
                                                                                )}
                                                                            </p>
                                                                            <p className="text-xs text-muted-foreground">
                                                                                {format(
                                                                                    new Date(
                                                                                        transaction.created_at,
                                                                                    ),
                                                                                    'h:mm a',
                                                                                )}
                                                                            </p>
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Badge
                                                                            variant={
                                                                                statusConfig[
                                                                                    transaction
                                                                                        .status
                                                                                ]
                                                                                    .variant
                                                                            }
                                                                        >
                                                                            {
                                                                                statusConfig[
                                                                                    transaction
                                                                                        .status
                                                                                ]
                                                                                    .label
                                                                            }
                                                                        </Badge>
                                                                    </TableCell>
                                                                    <TableCell className="text-right">
                                                                        {getAmountDisplay(
                                                                            transaction,
                                                                        )}
                                                                    </TableCell>
                                                                </TableRow>
                                                            );
                                                        },
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        {/* Mobile Cards */}
                                        <div className="space-y-4 md:hidden">
                                            {transactions.data.map(
                                                (transaction) => {
                                                    const config =
                                                        typeConfig[
                                                            transaction.type
                                                        ];
                                                    const Icon = config.icon;

                                                    return (
                                                        <Card
                                                            key={transaction.id}
                                                        >
                                                            <CardContent className="p-4">
                                                                <div className="mb-3 flex items-start justify-between">
                                                                    <div className="flex items-center gap-2">
                                                                        <div
                                                                            className={`flex h-10 w-10 items-center justify-center rounded-full ${config.bgColor}`}
                                                                        >
                                                                            <Icon
                                                                                className={`h-5 w-5 ${config.color}`}
                                                                            />
                                                                        </div>
                                                                        <div>
                                                                            <p className="font-medium">
                                                                                {
                                                                                    config.label
                                                                                }
                                                                            </p>
                                                                            <p className="text-xs text-muted-foreground">
                                                                                {format(
                                                                                    new Date(
                                                                                        transaction.created_at,
                                                                                    ),
                                                                                    'MMM dd, yyyy h:mm a',
                                                                                )}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    {getAmountDisplay(
                                                                        transaction,
                                                                    )}
                                                                </div>

                                                                <p className="mb-2 text-sm">
                                                                    {
                                                                        transaction.description
                                                                    }
                                                                </p>

                                                                {transaction.order_number && (
                                                                    <p className="mb-2 text-xs text-muted-foreground">
                                                                        Order:{' '}
                                                                        {
                                                                            transaction.order_number
                                                                        }
                                                                    </p>
                                                                )}

                                                                <Badge
                                                                    variant={
                                                                        statusConfig[
                                                                            transaction
                                                                                .status
                                                                        ]
                                                                            .variant
                                                                    }
                                                                >
                                                                    {
                                                                        statusConfig[
                                                                            transaction
                                                                                .status
                                                                        ].label
                                                                    }
                                                                </Badge>
                                                            </CardContent>
                                                        </Card>
                                                    );
                                                },
                                            )}
                                        </div>

                                        {/* Pagination */}
                                        {transactions.last_page > 1 && (
                                            <div className="mt-4 flex items-center justify-between border-t pt-4">
                                                <div className="text-sm text-muted-foreground">
                                                    Page{' '}
                                                    {transactions.current_page}{' '}
                                                    of {transactions.last_page}{' '}
                                                    ({transactions.total} total)
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        disabled={
                                                            transactions.current_page ===
                                                            1
                                                        }
                                                        onClick={() => {
                                                            router.get(
                                                                '/seller/payments/transactions',
                                                                {
                                                                    ...filters,
                                                                    page:
                                                                        transactions.current_page -
                                                                        1,
                                                                },
                                                                {
                                                                    preserveState: true,
                                                                },
                                                            );
                                                        }}
                                                    >
                                                        Previous
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        disabled={
                                                            transactions.current_page ===
                                                            transactions.last_page
                                                        }
                                                        onClick={() => {
                                                            router.get(
                                                                '/seller/payments/transactions',
                                                                {
                                                                    ...filters,
                                                                    page:
                                                                        transactions.current_page +
                                                                        1,
                                                                },
                                                                {
                                                                    preserveState: true,
                                                                },
                                                            );
                                                        }}
                                                    >
                                                        Next
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
