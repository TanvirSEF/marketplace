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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlertCircle, Eye, Search, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Product {
    id: number;
    title: string;
    slug: string;
    price: number;
    currency: string;
    status:
        | 'draft'
        | 'pending_approval'
        | 'published'
        | 'rejected'
        | 'disabled';
    total_sales: number;
    average_rating: number | null;
    rating_count: number;
    seller: {
        id: number;
        name: string;
        email: string;
    };
    category: {
        name: string;
    };
    created_at: string;
    updated_at: string;
}

interface AdminProductsProps {
    products: {
        data: Product[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        status?: string;
        search?: string;
    };
    flash?: {
        success?: string;
        error?: string;
    };
}

export default function AdminProducts({
    products,
    filters,
}: AdminProductsProps) {
    const page = usePage();
    const flash = (page.props as Record<string, unknown>)
        .flash as AdminProductsProps['flash'];

    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);
    const [suspendReason, setSuspendReason] = useState('');
    const [suspendError, setSuspendError] = useState('');
    const [reactivateDialogOpen, setReactivateDialogOpen] = useState(false);
    const [reactivateError, setReactivateError] = useState('');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSearch = () => {
        router.get(
            '/admin/products',
            {
                search: searchQuery,
                status: statusFilter !== 'all' ? statusFilter : undefined,
            },
            {
                preserveState: true,
            },
        );
    };

    const handleStatusFilterChange = (value: string) => {
        setStatusFilter(value);
        router.get(
            '/admin/products',
            {
                search: searchQuery || undefined,
                status: value !== 'all' ? value : undefined,
            },
            {
                preserveState: true,
            },
        );
    };

    const getStatusBadge = (status: Product['status']) => {
        const variants: Record<
            Product['status'],
            {
                variant: 'default' | 'secondary' | 'destructive' | 'outline';
                label: string;
            }
        > = {
            draft: { variant: 'secondary', label: 'Draft' },
            pending_approval: { variant: 'outline', label: 'Pending Approval' },
            published: { variant: 'default', label: 'Published' },
            rejected: { variant: 'destructive', label: 'Rejected' },
            disabled: { variant: 'destructive', label: 'Suspended' },
        };

        const config = variants[status];
        return <Badge variant={config.variant}>{config.label}</Badge>;
    };

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency || 'USD',
        }).format(amount / 100);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const handleSuspend = () => {
        if (!selectedProduct || !suspendReason.trim()) return;

        // Validate minimum length (matches backend validation)
        if (suspendReason.trim().length < 3) {
            setSuspendError('The reason must be at least 3 characters.');
            return;
        }

        setIsProcessing(true);
        setSuspendError('');
        router.patch(
            `/api/admin/products/${selectedProduct.id}/suspend`,
            {
                reason: suspendReason,
            },
            {
                onSuccess: () => {
                    setIsProcessing(false);
                    setSuspendDialogOpen(false);
                    setSuspendReason('');
                    setSuspendError('');
                    setSelectedProduct(null);
                    router.reload();
                },
                onError: (errors) => {
                    setIsProcessing(false);
                    if (errors.reason) {
                        setSuspendError(errors.reason);
                    } else if (errors.error) {
                        setSuspendError(errors.error);
                    } else if (typeof errors === 'string') {
                        setSuspendError(errors);
                    } else {
                        setSuspendError('An error occurred while suspending the product.');
                    }
                },
                onFinish: () => {
                    setIsProcessing(false);
                },
            },
        );
    };

    const openSuspendDialog = (product: Product) => {
        setSelectedProduct(product);
        setSuspendReason('');
        setSuspendError('');
        setSuspendDialogOpen(true);
    };

    const handleReactivate = () => {
        if (!selectedProduct) return;

        setIsProcessing(true);
        setReactivateError('');
        router.patch(
            `/api/admin/products/${selectedProduct.id}/reactivate`,
            {},
            {
                onSuccess: () => {
                    setIsProcessing(false);
                    setReactivateDialogOpen(false);
                    setReactivateError('');
                    setSelectedProduct(null);
                    router.reload();
                },
                onError: (errors) => {
                    setIsProcessing(false);
                    if (errors.error) {
                        setReactivateError(errors.error);
                    } else {
                        setReactivateError('An error occurred while reactivating the product.');
                    }
                },
            },
        );
    };

    const openReactivateDialog = (product: Product) => {
        setSelectedProduct(product);
        setReactivateError('');
        setReactivateDialogOpen(true);
    };

    const handleDelete = () => {
        if (!selectedProduct) return;

        setIsProcessing(true);
        setDeleteError('');
        router.delete(
            `/api/admin/products/${selectedProduct.id}`,
            {
                onSuccess: () => {
                    setIsProcessing(false);
                    setDeleteDialogOpen(false);
                    setDeleteError('');
                    setSelectedProduct(null);
                    router.reload();
                },
                onError: (errors) => {
                    setIsProcessing(false);
                    if (errors.error) {
                        setDeleteError(errors.error);
                    } else {
                        setDeleteError('An error occurred while deleting the product.');
                    }
                },
            },
        );
    };

    const openDeleteDialog = (product: Product) => {
        setSelectedProduct(product);
        setDeleteError('');
        setDeleteDialogOpen(true);
    };

    return (
        <AppLayout>
            <Head title="All Products" />

            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">All Products</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage all products in the marketplace
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href="/admin/products/pending">
                                View Pending
                            </Link>
                        </Button>
                    </div>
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

                {/* Filters */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="text-base">Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-4 sm:flex-row">
                            {/* Search */}
                            <div className="flex flex-1 gap-2">
                                <div className="relative flex-1">
                                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Search products..."
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                handleSearch();
                                            }
                                        }}
                                        className="pl-9"
                                    />
                                </div>
                                <Button onClick={handleSearch}>Search</Button>
                            </div>

                            {/* Status Filter */}
                            <Select
                                value={statusFilter}
                                onValueChange={handleStatusFilterChange}
                            >
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Statuses
                                    </SelectItem>
                                    <SelectItem value="published">
                                        Published
                                    </SelectItem>
                                    <SelectItem value="disabled">
                                        Suspended
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Products Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>Products</span>
                            <Badge variant="secondary">
                                {products.total} Total
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {products.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <p className="text-lg font-medium text-muted-foreground">
                                    No products found
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {filters.search || filters.status
                                        ? 'Try adjusting your filters'
                                        : 'No products in the system yet'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Product</TableHead>
                                            <TableHead>Seller</TableHead>
                                            <TableHead>Category</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">
                                                Price
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Sales
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Rating
                                            </TableHead>
                                            <TableHead>Updated</TableHead>
                                            <TableHead className="text-center">
                                                View
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Action
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {products.data.map((product) => (
                                            <TableRow key={product.id}>
                                                {/* Product */}
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">
                                                            {product.title}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            ID: {product.id}
                                                        </p>
                                                    </div>
                                                </TableCell>

                                                {/* Seller */}
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">
                                                            {product.seller
                                                                ?.name ||
                                                                'Unknown'}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {
                                                                product.seller
                                                                    ?.email
                                                            }
                                                        </p>
                                                    </div>
                                                </TableCell>

                                                {/* Category */}
                                                <TableCell>
                                                    {product.category?.name ||
                                                        'Uncategorized'}
                                                </TableCell>

                                                {/* Status */}
                                                <TableCell>
                                                    {getStatusBadge(
                                                        product.status,
                                                    )}
                                                </TableCell>

                                                {/* Price */}
                                                <TableCell className="text-right font-medium">
                                                    {formatCurrency(
                                                        product.price,
                                                        product.currency,
                                                    )}
                                                </TableCell>

                                                {/* Sales */}
                                                <TableCell className="text-right">
                                                    {product.total_sales}
                                                </TableCell>

                                                {/* Rating */}
                                                <TableCell className="text-right">
                                                    {product.rating_count > 0 &&
                                                    product.average_rating ? (
                                                        <div className="flex items-center justify-end gap-1">
                                                            <span className="font-medium">
                                                                {Number(
                                                                    product.average_rating,
                                                                ).toFixed(1)}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                (
                                                                {
                                                                    product.rating_count
                                                                }
                                                                )
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            -
                                                        </span>
                                                    )}
                                                </TableCell>

                                                {/* Updated */}
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {formatDate(
                                                        product.updated_at,
                                                    )}
                                                </TableCell>

                                                {/* View */}
                                                <TableCell className="text-center">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={`/products/${product.slug}`}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                </TableCell>

                                                {/* Action */}
                                                <TableCell className="text-right">
                                                    {product.status === 'published' && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() =>
                                                                openSuspendDialog(
                                                                    product,
                                                                )
                                                            }
                                                        >
                                                            Suspend
                                                        </Button>
                                                    )}
                                                    {product.status === 'disabled' && (
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() =>
                                                                    openReactivateDialog(
                                                                        product,
                                                                    )
                                                                }
                                                                className="text-green-600 hover:text-green-700"
                                                            >
                                                                <RotateCcw className="mr-1 h-4 w-4" />
                                                                Reactivate
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() =>
                                                                    openDeleteDialog(
                                                                        product,
                                                                    )
                                                                }
                                                                className="text-red-600 hover:text-red-700"
                                                            >
                                                                <Trash2 className="mr-1 h-4 w-4" />
                                                                Delete
                                                            </Button>
                                                        </div>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {/* Pagination */}
                        {products.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-6 py-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing page {products.current_page} of{' '}
                                    {products.last_page} ({products.total} total
                                    products)
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={products.current_page === 1}
                                        onClick={() => {
                                            router.get(
                                                '/admin/products',
                                                {
                                                    search: filters.search || undefined,
                                                    status: filters.status !== 'all' ? filters.status : undefined,
                                                    page: products.current_page - 1,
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
                                            products.current_page ===
                                            products.last_page
                                        }
                                        onClick={() => {
                                            router.get(
                                                '/admin/products',
                                                {
                                                    search: filters.search || undefined,
                                                    status: filters.status !== 'all' ? filters.status : undefined,
                                                    page: products.current_page + 1,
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
                    </CardContent>
                </Card>
            </div>

            {/* Suspend Dialog */}
            <Dialog open={suspendDialogOpen} onOpenChange={setSuspendDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-red-500" />
                            Suspend Product
                        </DialogTitle>
                        <DialogDescription>
                            Please provide a reason for suspending this product.
                            This action will prevent the product from being
                            visible on the marketplace.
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
                            Suspend Product
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reactivate Dialog */}
            <Dialog open={reactivateDialogOpen} onOpenChange={setReactivateDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <RotateCcw className="h-5 w-5 text-green-500" />
                            Reactivate Product
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to reactivate this product?
                            This will make the product visible on the marketplace again.
                        </DialogDescription>
                    </DialogHeader>
                    {reactivateError && (
                        <div className="py-2">
                            <p className="text-sm text-red-500">{reactivateError}</p>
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
                            className="bg-green-600 hover:bg-green-700"
                        >
                            Reactivate Product
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-red-500" />
                            Delete Product Permanently
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to permanently delete this product?
                            This action cannot be undone. The product and all associated data will be removed from the system.
                        </DialogDescription>
                    </DialogHeader>
                    {deleteError && (
                        <div className="py-2">
                            <p className="text-sm text-red-500">{deleteError}</p>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                            disabled={isProcessing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isProcessing}
                        >
                            Delete Permanently
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
