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
import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';
import axios from 'axios';
import { useState } from 'react';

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
        title: 'Pending',
        href: '/admin/sellers/pending',
    },
];

interface SellerProfile {
    id: number;
    display_name: string;
    company_name: string | null;
    country: string;
    bio: string | null;
    website: string | null;
    user: {
        name: string;
        email: string;
    };
    status: 'pending';
    created_at: string;
}

interface PendingSellersProps {
    applications: {
        data: SellerProfile[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

export default function PendingSellers({ applications }: PendingSellersProps) {
    const [selectedApplication, setSelectedApplication] =
        useState<SellerProfile | null>(null);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [rejectError, setRejectError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const handleApprove = async (profile: SellerProfile) => {
        setIsProcessing(true);

        try {
            await axios.patch(`/api/admin/sellers/${profile.id}/approve`, {});
            setIsProcessing(false);
            router.reload();
        } catch (error: unknown) {
            setIsProcessing(false);
            console.error('Failed to approve seller:', error);
        }
    };

    const handleReject = async () => {
        if (!selectedApplication || !rejectReason.trim()) return;

        setIsProcessing(true);
        setRejectError('');

        try {
            await axios.patch(
                `/api/admin/sellers/${selectedApplication.id}/reject`,
                {
                    reason: rejectReason,
                },
            );

            setIsProcessing(false);
            setRejectDialogOpen(false);
            setRejectReason('');
            setRejectError('');
            setSelectedApplication(null);
            router.reload();
        } catch (error: unknown) {
            setIsProcessing(false);
            if (axios.isAxiosError(error) && error.response?.data?.errors) {
                const errors = error.response.data.errors;
                if (errors.reason) {
                    setRejectError(errors.reason);
                } else if (errors.error) {
                    setRejectError(errors.error);
                } else {
                    setRejectError('An error occurred while rejecting the application.');
                }
            } else if (axios.isAxiosError(error) && error.response?.data?.message) {
                setRejectError(error.response.data.message);
            } else {
                setRejectError('An error occurred while rejecting the application.');
            }
        }
    };

    const openRejectDialog = (application: SellerProfile) => {
        setSelectedApplication(application);
        setRejectReason('');
        setRejectError('');
        setRejectDialogOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pending Seller Applications" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Pending Applications
                        </h1>
                        <p className="text-muted-foreground">
                            Review and approve seller applications.
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex gap-2">
                            <Link href="/admin/sellers">
                                <Button variant="outline" size="sm">View All</Button>
                            </Link>
                            <Link href="/admin/sellers/suspended">
                                <Button variant="outline" size="sm">View Suspended</Button>
                            </Link>
                            <Link href="/admin/sellers/rejected">
                                <Button variant="outline" size="sm">View Rejected</Button>
                            </Link>
                        </div>
                        <Badge variant="secondary" className="gap-1">
                            <Clock className="h-3 w-3" />
                            {applications.total} Pending
                        </Badge>
                    </div>
                </div>

                {/* Applications Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Seller Applications</CardTitle>
                        <CardDescription>
                            Applications awaiting your review
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Applicant</TableHead>
                                    <TableHead>Company</TableHead>
                                    <TableHead>Country</TableHead>
                                    <TableHead>Applied</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {applications.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No pending applications
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    applications.data.map((application) => (
                                        <TableRow key={application.id}>
                                            <TableCell>
                                                <div className="font-medium">
                                                    {application.display_name}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {application.user.email}
                                                </div>
                                                {application.bio && (
                                                    <div className="mt-1 max-w-xs truncate text-sm text-muted-foreground">
                                                        {application.bio}
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {application.company_name ||
                                                    '-'}
                                            </TableCell>
                                            <TableCell>
                                                {application.country}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(
                                                    application.created_at,
                                                ).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-1"
                                                        onClick={() =>
                                                            handleApprove(
                                                                application,
                                                            )
                                                        }
                                                        disabled={isProcessing}
                                                    >
                                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-1"
                                                        onClick={() =>
                                                            openRejectDialog(
                                                                application,
                                                            )
                                                        }
                                                        disabled={isProcessing}
                                                    >
                                                        <XCircle className="h-4 w-4 text-red-500" />
                                                        Reject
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

            {/* Reject Dialog */}
            <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-red-500" />
                            Reject Application
                        </DialogTitle>
                        <DialogDescription>
                            Please provide a reason for rejecting this seller
                            application. This will be shared with the applicant.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Textarea
                            placeholder="Enter rejection reason..."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            rows={4}
                            className={rejectError ? 'border-red-500' : ''}
                        />
                        {rejectError && (
                            <p className="mt-2 text-sm text-red-500">
                                {rejectError}
                            </p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setRejectDialogOpen(false)}
                            disabled={isProcessing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleReject}
                            disabled={!rejectReason.trim() || isProcessing}
                        >
                            Reject Application
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
