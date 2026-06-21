import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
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
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Eye, Download, Search, ShoppingBag } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Sales', href: '/admin/sales' },
    { title: 'All Orders', href: '/admin/sales/orders' },
];

interface OrderItem {
    id: number;
    product_title: string;
    quantity: number;
    subtotal: number;
    seller_name: string;
}

interface Order {
    id: number;
    order_number: string;
    status: string;
    total: number;
    subtotal: number;
    tax: number;
    currency: string;
    payment_method: string | null;
    paid_at: string | null;
    created_at: string;
    user: { id: number; name: string; email: string } | null;
    billing_name: string | null;
    items_count: number;
    items_total_qty: number;
    first_item_title: string | null;
    sellers: string[];
}

interface SalesOrdersProps {
    orders: {
        data: Order[];
        current_page: number;
        last_page: number;
        total: number;
        per_page: number;
    };
    filters: {
        search?: string;
        status?: string;
        start_date?: string;
        end_date?: string;
    };
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    completed: 'default',
    pending: 'secondary',
    processing: 'outline',
    refunded: 'destructive',
    cancelled: 'destructive',
    failed: 'destructive',
};

export default function SalesOrders({ orders, filters }: SalesOrdersProps) {
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
    const [startDate, setStartDate] = useState(filters?.start_date || '');
    const [endDate, setEndDate] = useState(filters?.end_date || '');
    const [detailOrder, setDetailOrder] = useState<Order | null>(null);
    const [detailItems, setDetailItems] = useState<OrderItem[]>([]);

    const formatPrice = (amount: number) =>
        new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

    const applyFilters = (overrides: Record<string, string | undefined> = {}) => {
        router.get(
            '/admin/sales/orders',
            {
                search: searchQuery || undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                start_date: startDate || undefined,
                end_date: endDate || undefined,
                ...overrides,
            },
            { preserveState: true },
        );
    };

    const handleStatusFilterChange = (value: string) => {
        setStatusFilter(value);
        router.get(
            '/admin/sales/orders',
            {
                search: searchQuery || undefined,
                status: value !== 'all' ? value : undefined,
                start_date: startDate || undefined,
                end_date: endDate || undefined,
            },
            { preserveState: true },
        );
    };

    const handlePageChange = (page: number) => {
        applyFilters({ page: page.toString() });
    };

    const handleExportCSV = () => {
        router.visit('/admin/sales/orders', {
            data: {
                search: searchQuery || undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                start_date: startDate || undefined,
                end_date: endDate || undefined,
                export: 'csv',
            },
        });
    };

    const openDetail = (order: Order) => {
        setDetailOrder(order);
        setDetailItems([]);
        import('axios').then(({ default: axios }) => {
            axios.get(`/api/admin/sales/${order.id}`).then((res) => {
                if (res.data?.items) {
                    setDetailItems(res.data.items);
                }
            }).catch(() => {});
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Sales Orders" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Sales Orders</h1>
                        <p className="text-muted-foreground">
                            View and manage all marketplace orders.
                        </p>
                    </div>
                    <Button variant="outline" className="gap-2" onClick={handleExportCSV}>
                        <Download className="h-4 w-4" />
                        Export
                    </Button>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <div className="relative flex-1">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search by order #, customer name, or email..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                    className="pl-9"
                                />
                            </div>
                            <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
                                <SelectTrigger className="w-full sm:w-44">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="processing">Processing</SelectItem>
                                    <SelectItem value="refunded">Refunded</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                    <SelectItem value="failed">Failed</SelectItem>
                                </SelectContent>
                            </Select>
                            <Input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full sm:w-40"
                                placeholder="From"
                            />
                            <Input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full sm:w-40"
                                placeholder="To"
                            />
                            <Button onClick={() => applyFilters()}>Apply</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Orders Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShoppingBag className="h-5 w-5" />
                            Orders
                            <Badge variant="secondary" className="ml-2">
                                {orders.total} Total
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {orders.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <ShoppingBag className="mb-4 h-12 w-12 text-muted-foreground" />
                                <p className="text-lg font-medium text-muted-foreground">No orders found</p>
                                <p className="text-sm text-muted-foreground">
                                    {filters?.search || filters?.status !== 'all' || filters?.start_date
                                        ? 'Try adjusting your filters'
                                        : 'Orders will appear here once customers make purchases'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Order</TableHead>
                                            <TableHead>Customer</TableHead>
                                            <TableHead>Products</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Total</TableHead>
                                            <TableHead>Date</TableHead>
                                            <TableHead className="w-16">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {orders.data.map((order) => (
                                            <TableRow key={order.id}>
                                                <TableCell>
                                                    <code className="rounded bg-muted px-2 py-1 text-xs font-medium">
                                                        {order.order_number}
                                                    </code>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">
                                                            {order.billing_name || order.user?.name || 'Guest'}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {order.user?.email}
                                                        </p>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="max-w-[200px] truncate text-sm">
                                                            {order.first_item_title || '—'}
                                                        </p>
                                                        {order.items_count > 1 && (
                                                            <p className="text-xs text-muted-foreground">
                                                                +{order.items_count - 1} more ({order.items_total_qty} items total)
                                                            </p>
                                                        )}
                                                        {order.items_count === 1 && (
                                                            <p className="text-xs text-muted-foreground">
                                                                {order.items_total_qty} item
                                                            </p>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={STATUS_VARIANTS[order.status] || 'outline'}>
                                                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right font-medium">
                                                    {formatPrice(order.total)}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-sm text-muted-foreground">
                                                        {formatDate(order.created_at)}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => openDetail(order)}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {/* Pagination */}
                        {orders.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-6 py-4">
                                <div className="text-sm text-muted-foreground">
                                    Page {orders.current_page} of {orders.last_page} &middot; {orders.total} orders
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={orders.current_page === 1}
                                        onClick={() => handlePageChange(orders.current_page - 1)}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={orders.current_page === orders.last_page}
                                        onClick={() => handlePageChange(orders.current_page + 1)}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Order Detail Dialog */}
                <Dialog open={!!detailOrder} onOpenChange={() => setDetailOrder(null)}>
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle>Order {detailOrder?.order_number}</DialogTitle>
                            <DialogDescription>
                                Placed on {detailOrder ? formatDate(detailOrder.created_at) : ''}
                            </DialogDescription>
                        </DialogHeader>
                        {detailOrder && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="font-medium text-muted-foreground">Customer</p>
                                        <p>{detailOrder.billing_name || detailOrder.user?.name || 'Guest'}</p>
                                        <p className="text-muted-foreground">{detailOrder.user?.email}</p>
                                    </div>
                                    <div>
                                        <p className="font-medium text-muted-foreground">Status</p>
                                        <Badge variant={STATUS_VARIANTS[detailOrder.status] || 'outline'}>
                                            {detailOrder.status.charAt(0).toUpperCase() + detailOrder.status.slice(1)}
                                        </Badge>
                                    </div>
                                    <div>
                                        <p className="font-medium text-muted-foreground">Payment</p>
                                        <p>{detailOrder.payment_method || 'N/A'}</p>
                                        {detailOrder.paid_at && (
                                            <p className="text-xs text-muted-foreground">Paid {formatDate(detailOrder.paid_at)}</p>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-medium text-muted-foreground">Seller{detailOrder.sellers.length !== 1 ? 's' : ''}</p>
                                        {detailOrder.sellers.map((s) => (
                                            <p key={s}>{s}</p>
                                        ))}
                                    </div>
                                </div>

                                {/* Items */}
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-muted-foreground">Items</p>
                                    {detailItems.length > 0 ? (
                                        <div className="space-y-2">
                                            {detailItems.map((item) => (
                                                <div key={item.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                                                    <div>
                                                        <p className="font-medium">{item.product_title}</p>
                                                        <p className="text-xs text-muted-foreground">by {item.seller_name} &middot; Qty: {item.quantity}</p>
                                                    </div>
                                                    <p className="font-medium">{formatPrice(item.subtotal)}</p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center rounded-md border p-4 text-sm text-muted-foreground">
                                            Loading items...
                                        </div>
                                    )}
                                </div>

                                {/* Totals */}
                                <div className="space-y-1 rounded-md border bg-muted/50 p-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span>{formatPrice(detailOrder.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Tax</span>
                                        <span>{formatPrice(detailOrder.tax)}</span>
                                    </div>
                                    <div className="flex justify-between border-t pt-1 font-medium">
                                        <span>Total</span>
                                        <span>{formatPrice(detailOrder.total)}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
