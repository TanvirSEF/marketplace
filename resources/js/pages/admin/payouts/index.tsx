import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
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
import AppLayout from '@/layouts/app-layout';
import type { PayoutRecord } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle,
    Clock,
    DollarSign,
    Loader2,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

interface PayoutsIndexProps {
    payouts: {
        data: PayoutRecord[];
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    statistics: {
        total: number;
        pending: number;
        processing: number;
        completed: number;
        failed: number;
        total_amount_pending: number;
        total_amount_processing: number;
        total_amount_paid: number;
    };
    filters: {
        status: string;
    };
    flash?: {
        success?: string;
        error?: string;
    };
}

export default function PayoutsIndex({
    payouts,
    statistics,
    filters,
}: PayoutsIndexProps) {
    const page = usePage();
    const flash = (page.props as Record<string, unknown>)
        .flash as PayoutsIndexProps['flash'];

    const [selectedPayout, setSelectedPayout] = useState<PayoutRecord | null>(
        null,
    );
    const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
    const [isFailDialogOpen, setIsFailDialogOpen] = useState(false);
    const [transactionReference, setTransactionReference] = useState('');
    const [failReason, setFailReason] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return (
                    <Badge
                        variant="secondary"
                        className="flex items-center gap-1"
                    >
                        <Clock className="h-3 w-3" />
                        Pending
                    </Badge>
                );
            case 'processing':
                return (
                    <Badge
                        variant="default"
                        className="flex items-center gap-1"
                    >
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Processing
                    </Badge>
                );
            case 'completed':
                return (
                    <Badge
                        variant="default"
                        className="flex items-center gap-1 bg-green-600"
                    >
                        <CheckCircle className="h-3 w-3" />
                        Completed
                    </Badge>
                );
            case 'failed':
                return (
                    <Badge
                        variant="destructive"
                        className="flex items-center gap-1"
                    >
                        <XCircle className="h-3 w-3" />
                        Failed
                    </Badge>
                );
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const handleProcess = (payout: PayoutRecord) => {
        setIsProcessing(true);
        router.patch(
            `/api/admin/payouts/${payout.id}/process`,
            {},
            {
                onFinish: () => setIsProcessing(false),
            },
        );
    };

    const handleCompleteClick = (payout: PayoutRecord) => {
        setSelectedPayout(payout);
        setIsCompleteDialogOpen(true);
    };

    const handleCompleteSubmit = () => {
        if (!selectedPayout) return;
        setIsProcessing(true);
        router.patch(
            `/api/admin/payouts/${selectedPayout.id}/complete`,
            { transaction_reference: transactionReference },
            {
                onFinish: () => {
                    setIsProcessing(false);
                    setIsCompleteDialogOpen(false);
                    setTransactionReference('');
                    setSelectedPayout(null);
                },
            },
        );
    };

    const handleFailClick = (payout: PayoutRecord) => {
        setSelectedPayout(payout);
        setIsFailDialogOpen(true);
    };

    const handleFailSubmit = () => {
        if (!selectedPayout) return;
        setIsProcessing(true);
        router.patch(
            `/api/admin/payouts/${selectedPayout.id}/fail`,
            { reason: failReason },
            {
                onFinish: () => {
                    setIsProcessing(false);
                    setIsFailDialogOpen(false);
                    setFailReason('');
                    setSelectedPayout(null);
                },
            },
        );
    };

    const handleStatusChange = (status: string) => {
        router.get(
            '/admin/payouts',
            { status },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <AppLayout>
            <Head title="Payout Management" />

            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold">Payout Management</h1>
                    <p className="mt-2 text-muted-foreground">
                        Manage seller payouts and withdrawals
                    </p>
                </div>

                {/* Flash Messages */}
                {flash?.error && (
                    <Alert variant="destructive" className="mb-6">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{flash.error}</AlertDescription>
                    </Alert>
                )}
                {flash?.success && (
                    <Alert className="mb-6 border-green-500 bg-green-50 dark:bg-green-950">
                        <AlertDescription className="text-green-900 dark:text-green-100">
                            {flash.success}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Statistics Cards */}
                <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pending Amount
                            </CardTitle>
                            <Clock className="h-4 w-4 text-yellow-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatCurrency(
                                    statistics.total_amount_pending,
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {statistics.pending} payouts
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Processing
                            </CardTitle>
                            <Loader2 className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatCurrency(
                                    statistics.total_amount_processing,
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {statistics.processing} payouts
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Paid
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {formatCurrency(statistics.total_amount_paid)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {statistics.completed} payouts
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Failed
                            </CardTitle>
                            <XCircle className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {statistics.failed}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Failed payouts
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filter */}
                <div className="mb-6 flex items-center gap-4">
                    <Label htmlFor="status-filter">Status:</Label>
                    <Select
                        value={filters.status}
                        onValueChange={handleStatusChange}
                    >
                        <SelectTrigger className="w-45" id="status-filter">
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="processing">
                                Processing
                            </SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Payouts Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Payouts</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>Seller</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Period</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payouts.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No payouts found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    payouts.data.map((payout) => (
                                        <TableRow key={payout.id}>
                                            <TableCell className="font-medium">
                                                #{payout.id}
                                            </TableCell>
                                            <TableCell>
                                                {payout.seller?.display_name ||
                                                    `User #${payout.seller_id}`}
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {formatCurrency(payout.amount)}
                                            </TableCell>
                                            <TableCell>
                                                {formatDate(
                                                    payout.period_start,
                                                )}{' '}
                                                -{' '}
                                                {formatDate(payout.period_end)}
                                            </TableCell>
                                            <TableCell>
                                                {getStatusBadge(payout.status)}
                                            </TableCell>
                                            <TableCell>
                                                {formatDate(payout.created_at)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    {payout.status ===
                                                        'pending' && (
                                                        <>
                                                            <Button
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleProcess(
                                                                        payout,
                                                                    )
                                                                }
                                                                disabled={
                                                                    isProcessing
                                                                }
                                                            >
                                                                Process
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="destructive"
                                                                onClick={() =>
                                                                    handleFailClick(
                                                                        payout,
                                                                    )
                                                                }
                                                                disabled={
                                                                    isProcessing
                                                                }
                                                            >
                                                                Fail
                                                            </Button>
                                                        </>
                                                    )}
                                                    {payout.status ===
                                                        'processing' && (
                                                        <Button
                                                            size="sm"
                                                            variant="default"
                                                            className="bg-green-600 hover:bg-green-700"
                                                            onClick={() =>
                                                                handleCompleteClick(
                                                                    payout,
                                                                )
                                                            }
                                                            disabled={
                                                                isProcessing
                                                            }
                                                        >
                                                            Complete
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Complete Dialog */}
                <Dialog
                    open={isCompleteDialogOpen}
                    onOpenChange={setIsCompleteDialogOpen}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Complete Payout</DialogTitle>
                            <DialogDescription>
                                Enter the transaction reference to mark this
                                payout as completed.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="transaction-ref">
                                    Transaction Reference
                                </Label>
                                <Input
                                    id="transaction-ref"
                                    placeholder="e.g., TXN123456789"
                                    value={transactionReference}
                                    onChange={(e) =>
                                        setTransactionReference(e.target.value)
                                    }
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setIsCompleteDialogOpen(false)}
                                disabled={isProcessing}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleCompleteSubmit}
                                disabled={!transactionReference || isProcessing}
                            >
                                {isProcessing
                                    ? 'Processing...'
                                    : 'Complete Payout'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Fail Dialog */}
                <Dialog
                    open={isFailDialogOpen}
                    onOpenChange={setIsFailDialogOpen}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Fail Payout</DialogTitle>
                            <DialogDescription>
                                Provide a reason for marking this payout as
                                failed.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="fail-reason">Reason</Label>
                                <Input
                                    id="fail-reason"
                                    placeholder="e.g., Invalid payout information"
                                    value={failReason}
                                    onChange={(e) =>
                                        setFailReason(e.target.value)
                                    }
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setIsFailDialogOpen(false)}
                                disabled={isProcessing}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={handleFailSubmit}
                                disabled={!failReason || isProcessing}
                            >
                                {isProcessing
                                    ? 'Processing...'
                                    : 'Mark as Failed'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
