import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { format } from 'date-fns';
import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    Clock,
    DollarSign,
    Info,
    Loader2,
    Plus,
    TrendingUp,
    Wallet,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

interface Payout {
    id: number;
    amount: number;
    currency: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    period_start: string;
    period_end: string;
    transaction_reference?: string;
    failure_reason?: string;
    notes?: string;
    created_at: string;
    processed_at?: string;
}

interface PayoutSummary {
    available_earnings: number;
    pending_payouts: number;
    total_earned: number;
    total_withdrawn: number;
    currency: string;
    minimum_withdrawal: number;
}

interface SellerPayoutsPageProps {
    payouts: {
        data: Payout[];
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
    summary: PayoutSummary;
    filters: {
        status?: string;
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
        title: 'Withdrawal Requests',
        href: '/seller/payments/payouts',
    },
];

const statusConfig = {
    pending: {
        label: 'Pending',
        variant: 'secondary' as const,
        icon: Clock,
        color: 'text-yellow-600 dark:text-yellow-400',
        bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
    },
    processing: {
        label: 'Processing',
        variant: 'default' as const,
        icon: Loader2,
        color: 'text-blue-600 dark:text-blue-400',
        bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    completed: {
        label: 'Completed',
        variant: 'default' as const,
        icon: CheckCircle2,
        color: 'text-green-600 dark:text-green-400',
        bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    failed: {
        label: 'Failed',
        variant: 'destructive' as const,
        icon: XCircle,
        color: 'text-red-600 dark:text-red-400',
        bgColor: 'bg-red-100 dark:bg-red-900/30',
    },
};

export default function SellerPayouts({
    payouts,
    summary,
    filters,
}: SellerPayoutsPageProps) {
    const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');

    const { data, setData, post, processing, errors, reset } = useForm({
        amount: summary.minimum_withdrawal,
        notes: '',
    });

    const handleStatusFilterChange = (value: string) => {
        setStatusFilter(value);
        router.get(
            '/seller/payments/payouts',
            {
                status: value !== 'all' ? value : undefined,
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

    const onSubmitWithdraw = (e: React.FormEvent) => {
        e.preventDefault();
        post('/api/seller/payments/withdraw', {
            preserveScroll: true,
            onSuccess: () => {
                setShowWithdrawDialog(false);
                reset();
            },
        });
    };

    const canWithdraw =
        summary.available_earnings >= summary.minimum_withdrawal;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Withdrawal Requests" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Withdrawal Requests
                        </h1>
                        <p className="text-muted-foreground">
                            Request and track your payout withdrawals
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/seller/payments/transactions">
                                <Wallet className="mr-2 h-4 w-4" />
                                Transactions
                            </Link>
                        </Button>
                        <Dialog
                            open={showWithdrawDialog}
                            onOpenChange={setShowWithdrawDialog}
                        >
                            <DialogTrigger asChild>
                                <Button disabled={!canWithdraw}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Request Withdrawal
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                                <form onSubmit={onSubmitWithdraw}>
                                    <DialogHeader>
                                        <DialogTitle>
                                            Request Withdrawal
                                        </DialogTitle>
                                        <DialogDescription>
                                            Withdraw your available earnings to
                                            your configured payout method.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4 py-4">
                                        <div className="rounded-lg bg-muted p-4">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-muted-foreground">
                                                    Available Earnings
                                                </span>
                                                <span className="text-lg font-bold text-green-600 dark:text-green-400">
                                                    {formatCurrency(
                                                        summary.available_earnings,
                                                        summary.currency,
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="amount">
                                                Withdrawal Amount
                                            </Label>
                                            <div className="relative">
                                                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                                                    $
                                                </span>
                                                <Input
                                                    id="amount"
                                                    type="number"
                                                    className="pl-8"
                                                    min={
                                                        summary.minimum_withdrawal
                                                    }
                                                    max={
                                                        summary.available_earnings
                                                    }
                                                    step={1}
                                                    value={data.amount}
                                                    onChange={(e) =>
                                                        setData(
                                                            'amount',
                                                            parseFloat(
                                                                e.target.value,
                                                            ) || 0,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                <span>
                                                    Min:{' '}
                                                    {formatCurrency(
                                                        summary.minimum_withdrawal,
                                                        summary.currency,
                                                    )}
                                                </span>
                                                <button
                                                    type="button"
                                                    className="text-primary hover:underline"
                                                    onClick={() =>
                                                        setData(
                                                            'amount',
                                                            summary.available_earnings /
                                                                100,
                                                        )
                                                    }
                                                >
                                                    Withdraw All
                                                </button>
                                            </div>
                                            {errors.amount && (
                                                <p className="text-sm text-destructive">
                                                    {errors.amount}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="notes">
                                                Notes (Optional)
                                            </Label>
                                            <Textarea
                                                id="notes"
                                                placeholder="Add any notes for this withdrawal..."
                                                value={data.notes}
                                                onChange={(e) =>
                                                    setData(
                                                        'notes',
                                                        e.target.value,
                                                    )
                                                }
                                                rows={3}
                                            />
                                            {errors.notes && (
                                                <p className="text-sm text-destructive">
                                                    {errors.notes}
                                                </p>
                                            )}
                                        </div>

                                        <Alert>
                                            <Info className="h-4 w-4" />
                                            <AlertDescription>
                                                Withdrawals are typically
                                                processed within 1-3 business
                                                days.
                                            </AlertDescription>
                                        </Alert>
                                    </div>
                                    <DialogFooter>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                setShowWithdrawDialog(false);
                                                reset();
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            {processing ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Processing...
                                                </>
                                            ) : (
                                                <>
                                                    <Wallet className="mr-2 h-4 w-4" />
                                                    Request Withdrawal
                                                </>
                                            )}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {/* Cannot Withdraw Alert */}
                {!canWithdraw && (
                    <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Minimum Earnings Required</AlertTitle>
                        <AlertDescription>
                            You need at least{' '}
                            {formatCurrency(
                                summary.minimum_withdrawal,
                                summary.currency,
                            )}{' '}
                            in available earnings to request a withdrawal. Your
                            current available earnings is{' '}
                            {formatCurrency(
                                summary.available_earnings,
                                summary.currency,
                            )}
                            .
                        </AlertDescription>
                    </Alert>
                )}

                {/* Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                                Pending Payouts
                            </CardTitle>
                            <Clock className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                                {formatCurrency(
                                    summary.pending_payouts,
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
                                Total Earned
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatCurrency(
                                    summary.total_earned,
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
                                Total Withdrawn
                            </CardTitle>
                            <Wallet className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {formatCurrency(
                                    summary.total_withdrawn,
                                    summary.currency,
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Successfully withdrawn
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Tabs Navigation */}
                <Tabs defaultValue="payouts" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:grid-cols-3">
                        <TabsTrigger value="transactions" asChild>
                            <Link href="/seller/payments/transactions">
                                Transactions
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="payouts">Payouts</TabsTrigger>
                        <TabsTrigger value="settings" asChild>
                            <Link href="/seller/payments/settings">
                                Settings
                            </Link>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="payouts" className="mt-6">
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
                                        value={statusFilter}
                                        onValueChange={handleStatusFilterChange}
                                    >
                                        <SelectTrigger className="w-full sm:w-48">
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Statuses
                                            </SelectItem>
                                            <SelectItem value="pending">
                                                Pending
                                            </SelectItem>
                                            <SelectItem value="processing">
                                                Processing
                                            </SelectItem>
                                            <SelectItem value="completed">
                                                Completed
                                            </SelectItem>
                                            <SelectItem value="failed">
                                                Failed
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Payouts Table */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Withdrawal History</CardTitle>
                                <CardDescription>
                                    {payouts?.total ?? 0} withdrawal request
                                    {(payouts?.total ?? 0) !== 1 ? 's' : ''}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {!payouts?.data?.length ? (
                                    <div className="flex flex-col items-center justify-center py-12">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                                            <Wallet className="h-8 w-8 text-muted-foreground" />
                                        </div>
                                        <h3 className="mt-4 text-lg font-semibold">
                                            No withdrawal requests yet
                                        </h3>
                                        <p className="mt-2 text-center text-sm text-muted-foreground">
                                            {canWithdraw
                                                ? 'Request your first withdrawal to transfer earnings to your account'
                                                : 'Start selling to build up your available earnings'}
                                        </p>
                                        {canWithdraw && (
                                            <Button
                                                className="mt-4"
                                                onClick={() =>
                                                    setShowWithdrawDialog(true)
                                                }
                                            >
                                                <Plus className="mr-2 h-4 w-4" />
                                                Request Withdrawal
                                            </Button>
                                        )}
                                    </div>
                                ) : (
                                    <>
                                        {/* Desktop Table */}
                                        <div className="hidden md:block">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>
                                                            Date
                                                        </TableHead>
                                                        <TableHead>
                                                            Period
                                                        </TableHead>
                                                        <TableHead>
                                                            Status
                                                        </TableHead>
                                                        <TableHead>
                                                            Reference
                                                        </TableHead>
                                                        <TableHead className="text-right">
                                                            Amount
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {payouts.data.map(
                                                        (payout) => {
                                                            const config =
                                                                statusConfig[
                                                                    payout
                                                                        .status
                                                                ];
                                                            const Icon =
                                                                config.icon;

                                                            return (
                                                                <TableRow
                                                                    key={
                                                                        payout.id
                                                                    }
                                                                >
                                                                    <TableCell>
                                                                        <div>
                                                                            <p className="font-medium">
                                                                                {format(
                                                                                    new Date(
                                                                                        payout.created_at,
                                                                                    ),
                                                                                    'MMM dd, yyyy',
                                                                                )}
                                                                            </p>
                                                                            <p className="text-xs text-muted-foreground">
                                                                                {format(
                                                                                    new Date(
                                                                                        payout.created_at,
                                                                                    ),
                                                                                    'h:mm a',
                                                                                )}
                                                                            </p>
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <div className="flex items-center gap-1 text-sm">
                                                                            <Calendar className="h-3 w-3 text-muted-foreground" />
                                                                            <span>
                                                                                {format(
                                                                                    new Date(
                                                                                        payout.period_start,
                                                                                    ),
                                                                                    'MMM dd',
                                                                                )}{' '}
                                                                                -{' '}
                                                                                {format(
                                                                                    new Date(
                                                                                        payout.period_end,
                                                                                    ),
                                                                                    'MMM dd, yyyy',
                                                                                )}
                                                                            </span>
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Badge
                                                                            variant={
                                                                                config.variant
                                                                            }
                                                                            className="gap-1"
                                                                        >
                                                                            {payout.status ===
                                                                            'processing' ? (
                                                                                <Icon className="h-3 w-3 animate-spin" />
                                                                            ) : (
                                                                                <Icon className="h-3 w-3" />
                                                                            )}
                                                                            {
                                                                                config.label
                                                                            }
                                                                        </Badge>
                                                                        {payout.failure_reason && (
                                                                            <p className="mt-1 text-xs text-destructive">
                                                                                {
                                                                                    payout.failure_reason
                                                                                }
                                                                            </p>
                                                                        )}
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        {payout.transaction_reference ? (
                                                                            <span className="font-mono text-sm">
                                                                                {
                                                                                    payout.transaction_reference
                                                                                }
                                                                            </span>
                                                                        ) : (
                                                                            <span className="text-muted-foreground">
                                                                                -
                                                                            </span>
                                                                        )}
                                                                    </TableCell>
                                                                    <TableCell className="text-right">
                                                                        <span className="font-medium">
                                                                            {formatCurrency(
                                                                                payout.amount,
                                                                                payout.currency,
                                                                            )}
                                                                        </span>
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
                                            {payouts.data.map((payout) => {
                                                const config =
                                                    statusConfig[payout.status];
                                                const Icon = config.icon;

                                                return (
                                                    <Card key={payout.id}>
                                                        <CardContent className="p-4">
                                                            <div className="mb-3 flex items-start justify-between">
                                                                <div>
                                                                    <p className="font-medium">
                                                                        {formatCurrency(
                                                                            payout.amount,
                                                                            payout.currency,
                                                                        )}
                                                                    </p>
                                                                    <p className="text-xs text-muted-foreground">
                                                                        {format(
                                                                            new Date(
                                                                                payout.created_at,
                                                                            ),
                                                                            'MMM dd, yyyy h:mm a',
                                                                        )}
                                                                    </p>
                                                                </div>
                                                                <Badge
                                                                    variant={
                                                                        config.variant
                                                                    }
                                                                    className="gap-1"
                                                                >
                                                                    {payout.status ===
                                                                    'processing' ? (
                                                                        <Icon className="h-3 w-3 animate-spin" />
                                                                    ) : (
                                                                        <Icon className="h-3 w-3" />
                                                                    )}
                                                                    {
                                                                        config.label
                                                                    }
                                                                </Badge>
                                                            </div>

                                                            <div className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
                                                                <Calendar className="h-3 w-3" />
                                                                <span>
                                                                    Period:{' '}
                                                                    {format(
                                                                        new Date(
                                                                            payout.period_start,
                                                                        ),
                                                                        'MMM dd',
                                                                    )}{' '}
                                                                    -{' '}
                                                                    {format(
                                                                        new Date(
                                                                            payout.period_end,
                                                                        ),
                                                                        'MMM dd, yyyy',
                                                                    )}
                                                                </span>
                                                            </div>

                                                            {payout.transaction_reference && (
                                                                <p className="text-xs text-muted-foreground">
                                                                    Ref:{' '}
                                                                    {
                                                                        payout.transaction_reference
                                                                    }
                                                                </p>
                                                            )}

                                                            {payout.failure_reason && (
                                                                <p className="mt-2 text-xs text-destructive">
                                                                    {
                                                                        payout.failure_reason
                                                                    }
                                                                </p>
                                                            )}
                                                        </CardContent>
                                                    </Card>
                                                );
                                            })}
                                        </div>

                                        {/* Pagination */}
                                        {payouts.last_page > 1 && (
                                            <div className="mt-4 flex items-center justify-between border-t pt-4">
                                                <div className="text-sm text-muted-foreground">
                                                    Page {payouts.current_page}{' '}
                                                    of {payouts.last_page} (
                                                    {payouts.total} total)
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        disabled={
                                                            payouts.current_page ===
                                                            1
                                                        }
                                                        onClick={() => {
                                                            router.get(
                                                                '/seller/payments/payouts',
                                                                {
                                                                    ...filters,
                                                                    page:
                                                                        payouts.current_page -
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
                                                            payouts.current_page ===
                                                            payouts.last_page
                                                        }
                                                        onClick={() => {
                                                            router.get(
                                                                '/seller/payments/payouts',
                                                                {
                                                                    ...filters,
                                                                    page:
                                                                        payouts.current_page +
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
