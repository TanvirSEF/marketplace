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
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle,
    Clock,
    ExternalLink,
    Package,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Admin',
        href: '/admin/dashboard',
    },
    {
        title: 'Products',
        href: '/admin/products',
    },
    {
        title: 'Pending',
        href: '/admin/products/pending',
    },
];

interface Product {
    id: number;
    title: string;
    slug: string;
    short_description: string;
    price: number;
    currency: string;
    version: string;
    seller: {
        name: string;
        email: string;
    };
    category: {
        name: string;
    };
    status: 'pendingApproval';
    created_at: string;
}

interface PendingProductsProps {
    products: {
        data: Product[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    flash?: {
        success?: string;
        error?: string;
    };
}

export default function PendingProducts({ products }: PendingProductsProps) {
    const page = usePage();
    const flash = (page.props as Record<string, unknown>)
        .flash as PendingProductsProps['flash'];

    const [selectedProduct, setSelectedProduct] = useState<Product | null>(
        null,
    );
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [rejectError, setRejectError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const formatPrice = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };

    const handleApprove = (product: Product) => {
        setIsProcessing(true);
        router.patch(
            `/api/admin/products/${product.id}/approve`,
            {},
            {
                onSuccess: () => {
                    setIsProcessing(false);
                    router.reload();
                },
                onError: () => {
                    setIsProcessing(false);
                },
            },
        );
    };

    const handleReject = () => {
        if (!selectedProduct || !rejectReason.trim()) return;

        setIsProcessing(true);
        setRejectError('');
        router.patch(
            `/api/admin/products/${selectedProduct.id}/reject`,
            {
                reason: rejectReason,
            },
            {
                onSuccess: () => {
                    setIsProcessing(false);
                    setRejectDialogOpen(false);
                    setRejectReason('');
                    setRejectError('');
                    setSelectedProduct(null);
                    router.reload();
                },
                onError: (errors) => {
                    setIsProcessing(false);
                    if (errors.reason) {
                        setRejectError(errors.reason);
                    } else if (errors.error) {
                        setRejectError(errors.error);
                    } else {
                        setRejectError('An error occurred while rejecting the product.');
                    }
                },
            },
        );
    };

    const openRejectDialog = (product: Product) => {
        setSelectedProduct(product);
        setRejectReason('');
        setRejectError('');
        setRejectDialogOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pending Product Approvals" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Pending Products
                        </h1>
                        <p className="text-muted-foreground">
                            Review and approve product submissions.
                        </p>
                    </div>
                    <Badge variant="secondary" className="gap-1">
                        <Clock className="h-3 w-3" />
                        {products.total} Pending
                    </Badge>
                </div>

                {/* Flash Messages */}
                {flash?.error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{flash.error}</AlertDescription>
                    </Alert>
                )}
                {flash?.success && (
                    <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
                        <AlertDescription className="text-green-900 dark:text-green-100">
                            {flash.success}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Products Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5" />
                            Product Submissions
                        </CardTitle>
                        <CardDescription>
                            Products awaiting your review and approval
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Seller</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Submitted</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No pending products
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    products.data.map((product) => (
                                        <TableRow key={product.id}>
                                            <TableCell>
                                                <div className="font-medium">
                                                    {product.title}
                                                </div>
                                                <div className="max-w-xs truncate text-sm text-muted-foreground">
                                                    {product.short_description}
                                                </div>
                                                <div className="mt-1 text-xs text-muted-foreground">
                                                    Version: {product.version}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium">
                                                    {product.seller.name}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {product.seller.email}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {product.category.name}
                                            </TableCell>
                                            <TableCell>
                                                {formatPrice(
                                                    product.price,
                                                    product.currency,
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(
                                                    product.created_at,
                                                ).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={`/products/${product.slug}`}
                                                        target="_blank"
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                        >
                                                            <ExternalLink className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-1"
                                                        onClick={() =>
                                                            handleApprove(
                                                                product,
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
                                                                product,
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
                            Reject Product
                        </DialogTitle>
                        <DialogDescription>
                            Please provide a reason for rejecting this product.
                            This will be shared with the seller.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        {selectedProduct && (
                            <div className="mb-4 rounded-md bg-muted p-3">
                                <div className="font-medium">
                                    {selectedProduct.title}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    by {selectedProduct.seller.name}
                                </div>
                            </div>
                        )}
                        <Textarea
                            placeholder="Enter rejection reason..."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            rows={4}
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
                            Reject Product
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
