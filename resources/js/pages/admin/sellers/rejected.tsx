import { Alert, AlertDescription } from '@/components/ui/alert';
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
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { CheckCircle, UserCheck, XCircle } from 'lucide-react';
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
    {
        title: 'Rejected',
        href: '/admin/sellers/rejected',
    },
];

interface RejectedSeller {
    id: number;
    display_name: string;
    company_name: string | null;
    user: {
        name: string;
        email: string;
    };
    rejection_reason: string;
    rejected_at: string;
    rejected_by: {
        name: string;
        email: string;
    } | null;
    status: 'rejected';
}

interface RejectedSellersProps {
    sellers: {
        data: RejectedSeller[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

export default function RejectedSellers({ sellers }: RejectedSellersProps) {
    const [selectedSeller, setSelectedSeller] = useState<RejectedSeller | null>(null);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Clear success message after 5 seconds
    useEffect(() => {
        if (!successMessage) return;
        const timer = setTimeout(() => setSuccessMessage(null), 5000);
        return () => clearTimeout(timer);
    }, [successMessage]);

    const handleApprove = async () => {
        if (!selectedSeller) return;

        setIsProcessing(true);

        try {
            const response = await axios.patch(
                `/api/admin/sellers/${selectedSeller.id}/approve`,
                {},
            );

            setIsProcessing(false);
            setApproveDialogOpen(false);
            setSelectedSeller(null);
            // Show success message
            setSuccessMessage(response.data?.message || 'Seller has been approved successfully.');
            setTimeout(() => setSuccessMessage(null), 5000);
            router.reload();
        } catch (error: unknown) {
            setIsProcessing(false);
            console.error('Failed to approve seller:', error);
        }
    };

    const openApproveDialog = (seller: RejectedSeller) => {
        setSelectedSeller(seller);
        setApproveDialogOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Rejected Sellers" />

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
                            Rejected Sellers
                        </h1>
                        <p className="text-muted-foreground">
                            View and manage rejected seller applications.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href="/admin/sellers">
                            <Button variant="outline">View All Sellers</Button>
                        </Link>
                        <Link href="/admin/sellers/pending">
                            <Button variant="outline">View Pending</Button>
                        </Link>
                        <Link href="/admin/sellers/suspended">
                            <Button variant="outline">View Suspended</Button>
                        </Link>
                    </div>
                </div>

                {/* Sellers Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <XCircle className="h-5 w-5" />
                            Rejected Sellers
                        </CardTitle>
                        <CardDescription>
                            Total: {sellers.total} rejected sellers
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Seller</TableHead>
                                    <TableHead>Company</TableHead>
                                    <TableHead>Rejection Reason</TableHead>
                                    <TableHead>Rejected By</TableHead>
                                    <TableHead>Rejected Date</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sellers.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No rejected sellers found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    sellers.data.map((seller) => (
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
                                                <div className="max-w-xs truncate text-sm">
                                                    {seller.rejection_reason}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {seller.rejected_by ? (
                                                    <div className="text-sm">
                                                        {seller.rejected_by.name}
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-muted-foreground">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(
                                                    seller.rejected_at,
                                                ).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="gap-1"
                                                    onClick={() =>
                                                        openApproveDialog(seller)
                                                    }
                                                >
                                                    <UserCheck className="h-4 w-4 text-green-500" />
                                                    Approve
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            {/* Approve Dialog */}
            <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <UserCheck className="h-5 w-5 text-green-500" />
                            Approve Seller
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to approve this previously rejected seller?
                            This will allow them to sell products on the marketplace.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedSeller && (
                        <div className="py-4">
                            <div className="rounded-lg bg-muted p-4">
                                <div className="font-medium">{selectedSeller.display_name}</div>
                                <div className="text-sm text-muted-foreground">{selectedSeller.user.email}</div>
                                <div className="mt-2 text-sm">
                                    <span className="font-medium">Previous rejection reason: </span>
                                    {selectedSeller.rejection_reason}
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setApproveDialogOpen(false)}
                            disabled={isProcessing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="default"
                            onClick={handleApprove}
                            disabled={isProcessing}
                            className="gap-1"
                        >
                            <UserCheck className="h-4 w-4" />
                            Approve Seller
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
