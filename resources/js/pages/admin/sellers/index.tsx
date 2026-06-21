import { Alert, AlertDescription } from '@/components/ui/alert';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { AlertCircle, CheckCircle, Store, XCircle } from 'lucide-react';
import axios from 'axios';
import { useEffect, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Admin',
        href: '/admin/dashboard',
    },
    {
        title: 'Sellers',
        href: '/admin/sellers',
    },
];

interface Seller {
    id: number;
    display_name: string;
    company_name: string | null;
    user: {
        name: string;
        email: string;
    };
    status: 'pending' | 'approved' | 'rejected' | 'suspended';
    created_at: string;
}

interface SellersIndexProps {
    sellers: {
        data: Seller[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

const statusConfig = {
    pending: {
        label: 'Pending',
        variant: 'secondary' as const,
        icon: AlertCircle,
    },
    approved: {
        label: 'Approved',
        variant: 'default' as const,
        icon: CheckCircle,
    },
    rejected: {
        label: 'Rejected',
        variant: 'destructive' as const,
        icon: XCircle,
    },
    suspended: {
        label: 'Suspended',
        variant: 'destructive' as const,
        icon: AlertCircle,
    },
};

export default function SellersIndex({ sellers }: SellersIndexProps) {
    const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
    const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);
    const [suspendReason, setSuspendReason] = useState('');
    const [suspendError, setSuspendError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Clear success message after 5 seconds
    useEffect(() => {
        if (!successMessage) return;
        const timer = setTimeout(() => setSuccessMessage(null), 5000);
        return () => clearTimeout(timer);
    }, [successMessage]);

    const handleSuspend = async () => {
        if (!selectedSeller || !suspendReason.trim()) return;

        setIsProcessing(true);
        setSuspendError('');

        try {
            const response = await axios.patch(
                `/api/admin/sellers/${selectedSeller.id}/suspend`,
                {
                    reason: suspendReason,
                },
            );

            setIsProcessing(false);
            setSuspendDialogOpen(false);
            setSuspendReason('');
            setSuspendError('');
            setSelectedSeller(null);
            // Show success message
            setSuccessMessage(response.data?.message || 'Seller has been suspended successfully.');
            setTimeout(() => setSuccessMessage(null), 5000);
            router.reload();
        } catch (error: unknown) {
            setIsProcessing(false);
            if (axios.isAxiosError(error) && error.response?.data?.errors) {
                const errors = error.response.data.errors;
                if (errors.reason) {
                    setSuspendError(errors.reason);
                } else if (errors.error) {
                    setSuspendError(errors.error);
                } else {
                    setSuspendError('An error occurred while suspending the seller.');
                }
            } else if (axios.isAxiosError(error) && error.response?.data?.message) {
                setSuspendError(error.response.data.message);
            } else {
                setSuspendError('An error occurred while suspending the seller.');
            }
        }
    };

    const openSuspendDialog = (seller: Seller) => {
        setSelectedSeller(seller);
        setSuspendReason('');
        setSuspendError('');
        setSuspendDialogOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Sellers" />

            <div className="flex flex-col gap-6 p-6">
                {/* Success Message */}
                {successMessage && (
                    <Alert className="bg-green-50 border-green-200">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                            {successMessage}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Manage Sellers
                        </h1>
                        <p className="text-muted-foreground">
                            View and manage all seller accounts.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href="/admin/sellers/pending">
                            <Button variant="outline">View Pending</Button>
                        </Link>
                        <Link href="/admin/sellers/suspended">
                            <Button variant="outline">View Suspended</Button>
                        </Link>
                        <Link href="/admin/sellers/rejected">
                            <Button variant="outline">View Rejected</Button>
                        </Link>
                    </div>
                </div>

                {/* Sellers Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Store className="h-5 w-5" />
                            All Sellers
                        </CardTitle>
                        <CardDescription>
                            Total: {sellers.total} sellers
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Seller</TableHead>
                                    <TableHead>Company</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Joined</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sellers.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No sellers found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    sellers.data.map((seller) => {
                                        const StatusIcon =
                                            statusConfig[seller.status].icon;
                                        return (
                                            <TableRow key={seller.id}>
                                                <TableCell>
                                                    <div className="font-medium">
                                                        {seller.display_name}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {seller.user.email}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {seller.company_name || '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            statusConfig[
                                                                seller.status
                                                            ].variant
                                                        }
                                                        className="gap-1"
                                                    >
                                                        <StatusIcon className="h-3 w-3" />
                                                        {
                                                            statusConfig[
                                                                seller.status
                                                            ].label
                                                        }
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {new Date(
                                                        seller.created_at,
                                                    ).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {seller.status ===
                                                        'approved' && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() =>
                                                                openSuspendDialog(
                                                                    seller,
                                                                )
                                                            }
                                                        >
                                                            Suspend
                                                        </Button>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            {/* Suspend Dialog */}
            <Dialog open={suspendDialogOpen} onOpenChange={setSuspendDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-red-500" />
                            Suspend Seller
                        </DialogTitle>
                        <DialogDescription>
                            Please provide a reason for suspending this seller.
                            This action will prevent the seller from selling
                            products on the marketplace.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Textarea
                            placeholder="Enter suspension reason..."
                            value={suspendReason}
                            onChange={(e) => setSuspendReason(e.target.value)}
                            rows={4}
                            className={suspendError ? 'border-red-500' : ''}
                        />
                        {suspendError && (
                            <p className="mt-2 text-sm text-red-500">
                                {suspendError}
                            </p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setSuspendDialogOpen(false)}
                            disabled={isProcessing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleSuspend}
                            disabled={!suspendReason.trim() || isProcessing}
                        >
                            Suspend Seller
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
