import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import AppLayout from '@/layouts/app-layout';
import type { Auth } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Edit, Eye, MoreVertical, Plus, Search, Trash2 } from 'lucide-react';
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
    main_image_url: string | null;
    created_at: string;
    updated_at: string;
}

interface SellerProductsProps {
    auth: Auth;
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
}

export default function SellerProducts({
    products,
    filters,
}: SellerProductsProps) {
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');

    const handleSearch = () => {
        router.get(
            '/seller/products',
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
            '/seller/products',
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
            disabled: { variant: 'secondary', label: 'Disabled' },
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

    const handleDelete = (productId: number) => {
        if (
            confirm(
                'Are you sure you want to delete this product? This action cannot be undone.',
            )
        ) {
            router.delete(`/api/seller/products/${productId}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout>
            <Head title="My Products" />

            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">My Products</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage your digital products
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/seller/products/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Add New Product
                        </Link>
                    </Button>
                </div>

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
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="pending_approval">
                                        Pending Approval
                                    </SelectItem>
                                    <SelectItem value="published">
                                        Published
                                    </SelectItem>
                                    <SelectItem value="rejected">
                                        Rejected
                                    </SelectItem>
                                    <SelectItem value="disabled">
                                        Disabled
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Products Table */}
                <Card>
                    <CardContent className="p-0">
                        {products.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <p className="text-lg font-medium text-muted-foreground">
                                    No products found
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {filters.search || filters.status
                                        ? 'Try adjusting your filters'
                                        : 'Get started by creating your first product'}
                                </p>
                                {!filters.search && !filters.status && (
                                    <Button asChild className="mt-4">
                                        <Link href="/seller/products/create">
                                            <Plus className="mr-2 h-4 w-4" />
                                            Create Product
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-16"></TableHead>
                                                <TableHead>Product</TableHead>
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
                                                <TableHead className="w-12"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {products.data.map((product) => (
                                                <TableRow key={product.id}>
                                                    {/* Image */}
                                                    <TableCell>
                                                        <div className="h-12 w-12 overflow-hidden rounded border bg-muted">
                                                            {product.main_image_url ? (
                                                                <img
                                                                    src={
                                                                        product.main_image_url
                                                                    }
                                                                    alt={
                                                                        product.title
                                                                    }
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                                                                    No image
                                                                </div>
                                                            )}
                                                        </div>
                                                    </TableCell>

                                                    {/* Title */}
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
                                                        {product.rating_count >
                                                        0 ? (
                                                            <div className="flex items-center justify-end gap-1">
                                                                <span className="font-medium">
                                                                    {product.average_rating !==
                                                                        null &&
                                                                    typeof product.average_rating ===
                                                                        'number'
                                                                        ? product.average_rating.toFixed(
                                                                              1,
                                                                          )
                                                                        : parseFloat(
                                                                              String(
                                                                                  product.average_rating ??
                                                                                      0,
                                                                              ),
                                                                          ).toFixed(
                                                                              1,
                                                                          )}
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

                                                    {/* Actions */}
                                                    <TableCell>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger
                                                                asChild
                                                            >
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8"
                                                                >
                                                                    <MoreVertical className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem
                                                                    asChild
                                                                >
                                                                    <Link
                                                                        href={`/products/${product.slug}`}
                                                                    >
                                                                        <Eye className="mr-2 h-4 w-4" />
                                                                        View
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    asChild
                                                                >
                                                                    <Link
                                                                        href={`/seller/products/${product.id}/edit`}
                                                                    >
                                                                        <Edit className="mr-2 h-4 w-4" />
                                                                        Edit
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    className="text-destructive focus:text-destructive"
                                                                    onClick={() =>
                                                                        handleDelete(
                                                                            product.id,
                                                                        )
                                                                    }
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Pagination */}
                                {products.last_page > 1 && (
                                    <div className="flex items-center justify-between border-t px-6 py-4">
                                        <div className="text-sm text-muted-foreground">
                                            Showing page {products.current_page}{' '}
                                            of {products.last_page} (
                                            {products.total} total products)
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    products.current_page === 1
                                                }
                                                onClick={() => {
                                                    router.get(
                                                        '/seller/products',
                                                        {
                                                            ...filters,
                                                            page:
                                                                products.current_page -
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
                                                    products.current_page ===
                                                    products.last_page
                                                }
                                                onClick={() => {
                                                    router.get(
                                                        '/seller/products',
                                                        {
                                                            ...filters,
                                                            page:
                                                                products.current_page +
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
            </div>
        </AppLayout>
    );
}
