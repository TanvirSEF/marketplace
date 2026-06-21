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
import { Ban, CheckCircle, UserCheck } from 'lucide-react';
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
        title: 'Suspended',
        href: '/admin/sellers/suspended',
    },
];

interface SuspendedSeller {
    id: number;
    display_name: string;
    company_name: string | null;
    user: {
        name: string;
        email: string;
    };
    suspension_reason: string;
    suspended_at: string;
    suspended_by: {
        name: string;
        email: string;
    } | null;
    status: 'suspended';
}

interface SuspendedSellersProps {
    sellers: {
        data: SuspendedSeller[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

export default function SuspendedSellers({ sellers }: SuspendedSellersProps) {
    const [selectedSeller, setSelectedSeller] = useState<SuspendedSeller | null>(null);
    const [reactivateDialogOpen, setReactivateDialogOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Clear success message after 5 seconds
    useEffect(() => {
        if (!successMessage) return;
        const timer = setTimeout(() => setSuccessMessage(null), 5000);
        return () => clearTimeout(timer);
    }, [successMessage]);

    const handleReactivate = async () => {
        if (!selectedSeller) return;

        setIsProcessing(true);

        try {
            const response = await axios.patch(
                `/api/admin/sellers/${selectedSeller.id}/approve`,
                {},
            );

            setIsProcessing(false);
            setReactivateDialogOpen(false);
            setSelectedSeller(null);
            // Show success message
            setSuccessMessage(response.data?.message || 'Seller has been reactivated successfully.');
            setTimeout(() => setSuccessMessage(null), 5000);
            router.reload();
        } catch (error: unknown) {
            setIsProcessing(false);
            console.error('Failed to reactivate seller:', error);
        }
    };

    const openReactivateDialog = (seller: SuspendedSeller) => {
        setSelectedSeller(seller);
        setReactivateDialogOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Suspended Sellers" />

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
                            Suspended Sellers
                        </h1>
                        <p className="text-muted-foreground">
                            View and manage suspended seller accounts.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href="/admin/sellers">
                            <Button variant="outline">View All Sellers</Button>
                        </Link>
                        <Link href="/admin/sellers/pending">
                            <Button variant="outline">View Pending</Button>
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
                            <Ban className="h-5 w-5" />
                            Suspended Sellers
                        </CardTitle>
                        <CardDescription>
                            Total: {sellers.total} suspended sellers
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Seller</TableHead>
                                    <TableHead>Company</TableHead>
                                    <TableHead>Suspension Reason</TableHead>
                                    <TableHead>Suspended By</TableHead>
                                    <TableHead>Suspended Date</TableHead>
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
                                            No suspended sellers found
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
                                                    {seller.suspension_reason}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {seller.suspended_by ? (
                                                    <div className="text-sm">
                                                        {seller.suspended_by.name}
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-muted-foreground">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(
                                                    seller.suspended_at,
                                                ).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="gap-1"
                                                    onClick={() =>
                                                        openReactivateDialog(seller)
                                                    }
                                                >
                                                    <UserCheck className="h-4 w-4 text-green-500" />
                                                    Reactivate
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

            {/* Reactivate Dialog */}
            <Dialog open={reactivateDialogOpen} onOpenChange={setReactivateDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <UserCheck className="h-5 w-5 text-green-500" />
                            Reactivate Seller
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to reactivate this seller?
                            This will restore their ability to sell products on the marketplace.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedSeller && (
                        <div className="py-4">
                            <div className="rounded-lg bg-muted p-4">
                                <div className="font-medium">{selectedSeller.display_name}</div>
                                <div className="text-sm text-muted-foreground">{selectedSeller.user.email}</div>
                                <div className="mt-2 text-sm">
                                    <span className="font-medium">Suspension reason: </span>
                                    {selectedSeller.suspension_reason}
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setReactivateDialogOpen(false)}
                            disabled={isProcessing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="default"
                            onClick={handleReactivate}
                            disabled={isProcessing}
                            className="gap-1"
                        >
                            <UserCheck className="h-4 w-4" />
                            Reactivate Seller
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
