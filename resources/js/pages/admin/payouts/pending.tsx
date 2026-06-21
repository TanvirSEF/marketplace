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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle,
    Clock,
    DollarSign,
    Loader2,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Admin',
        href: '/admin/dashboard',
    },
    {
        title: 'Payouts',
        href: '/admin/payouts',
    },
    {
        title: 'Pending',
        href: '/admin/payouts/pending',
    },
];

interface PendingPayoutsProps {
    payouts: {
        data: PayoutRecord[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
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
}

export default function PendingPayouts({
    payouts,
    statistics,
}: PendingPayoutsProps) {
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pending Payouts" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Pending Payouts
                        </h1>
                        <p className="text-muted-foreground">
                            Review and process pending seller payouts.
                        </p>
                    </div>
                    <Badge variant="secondary" className="gap-1">
                        <Clock className="h-3 w-3" />
                        {statistics.pending} Pending
                    </Badge>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-3">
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
                                {statistics.pending} payouts awaiting processing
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
                                {statistics.processing} payouts in progress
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
                                {statistics.completed} completed payouts
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Payouts Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <DollarSign className="h-5 w-5" />
                            Pending Payouts
                        </CardTitle>
                        <CardDescription>
                            Payouts awaiting your review and processing
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>Seller</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Period</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payouts.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No pending payouts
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
                                                {formatDate(payout.created_at)}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-1"
                                                        onClick={() =>
                                                            handleProcess(
                                                                payout,
                                                            )
                                                        }
                                                        disabled={isProcessing}
                                                    >
                                                        <Loader2 className="h-4 w-4" />
                                                        Process
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-1"
                                                        onClick={() =>
                                                            handleCompleteClick(
                                                                payout,
                                                            )
                                                        }
                                                        disabled={isProcessing}
                                                    >
                                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                                        Complete
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-1"
                                                        onClick={() =>
                                                            handleFailClick(
                                                                payout,
                                                            )
                                                        }
                                                        disabled={isProcessing}
                                                    >
                                                        <XCircle className="h-4 w-4 text-red-500" />
                                                        Fail
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            {/* Complete Dialog */}
            <Dialog
                open={isCompleteDialogOpen}
                onOpenChange={setIsCompleteDialogOpen}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            Complete Payout
                        </DialogTitle>
                        <DialogDescription>
                            Mark this payout as completed and provide the
                            transaction reference.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        {selectedPayout && (
                            <div className="mb-4 rounded-md bg-muted p-3">
                                <div className="font-medium">
                                    Payout #{selectedPayout.id}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    Amount:{' '}
                                    {formatCurrency(selectedPayout.amount)}
                                </div>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="transaction-reference">
                                Transaction Reference
                            </Label>
                            <Input
                                id="transaction-reference"
                                placeholder="Enter transaction reference..."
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
                            disabled={
                                !transactionReference.trim() || isProcessing
                            }
                        >
                            Complete Payout
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Fail Dialog */}
            <Dialog open={isFailDialogOpen} onOpenChange={setIsFailDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-red-500" />
                            Mark Payout as Failed
                        </DialogTitle>
                        <DialogDescription>
                            Please provide a reason for marking this payout as
                            failed.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        {selectedPayout && (
                            <div className="mb-4 rounded-md bg-muted p-3">
                                <div className="font-medium">
                                    Payout #{selectedPayout.id}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    Amount:{' '}
                                    {formatCurrency(selectedPayout.amount)}
                                </div>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="fail-reason">Reason</Label>
                            <Input
                                id="fail-reason"
                                placeholder="Enter failure reason..."
                                value={failReason}
                                onChange={(e) => setFailReason(e.target.value)}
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
                            disabled={!failReason.trim() || isProcessing}
                        >
                            Mark as Failed
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
