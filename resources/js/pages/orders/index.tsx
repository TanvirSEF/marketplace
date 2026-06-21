import { PriceDisplay } from '@/components/price-display';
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { format } from 'date-fns';
import { ChevronRight, Package, ShoppingBag } from 'lucide-react';

interface OrderItem {
    id: number;
    product_title: string;
    product_image_url: string;
    price: number;
    quantity: number;
    currency: string;
    seller_name: string;
}

interface Order {
    id: number;
    order_number: string;
    total: number;
    currency: string;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
    payment_method: string;
    created_at: string;
    paid_at: string | null;
    items: OrderItem[];
}

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface OrdersPageProps {
    orders: {
        data: Order[];
        meta: PaginationMeta;
        links: {
            first: string | null;
            last: string | null;
            prev: string | null;
            next: string | null;
        };
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'My Orders',
        href: '/orders',
    },
];

const statusConfig = {
    pending: {
        label: 'Pending',
        variant: 'secondary' as const,
    },
    processing: {
        label: 'Processing',
        variant: 'default' as const,
    },
    completed: {
        label: 'Completed',
        variant: 'default' as const,
    },
    failed: {
        label: 'Failed',
        variant: 'destructive' as const,
    },
    refunded: {
        label: 'Refunded',
        variant: 'outline' as const,
    },
};

export default function OrdersIndex({ orders }: OrdersPageProps) {
    // Safe access to pagination meta with defaults
    const hasOrders = orders?.data?.length > 0;
    const totalOrders = orders?.meta?.total ?? 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Orders" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            My Purchases
                        </h1>
                        <p className="text-muted-foreground">
                            View and manage your order history
                        </p>
                    </div>
                </div>

                {/* Orders List */}
                {!hasOrders ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-16">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                                <ShoppingBag className="h-10 w-10 text-muted-foreground" />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold">
                                No orders yet
                            </h3>
                            <p className="mt-2 text-center text-sm text-muted-foreground">
                                Start shopping to see your orders here
                            </p>
                            <Button asChild className="mt-6">
                                <Link href="/products">Browse Products</Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>Order History</CardTitle>
                            <CardDescription>
                                {totalOrders} order
                                {totalOrders !== 1 ? 's' : ''} in total
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {/* Desktop Table View */}
                                <div className="hidden md:block">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Order</TableHead>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Items</TableHead>
                                                <TableHead>Total</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">
                                                    Actions
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {orders.data.map((order) => (
                                                <TableRow key={order.id}>
                                                    <TableCell className="font-mono font-medium">
                                                        {order.order_number}
                                                    </TableCell>
                                                    <TableCell>
                                                        {format(
                                                            new Date(
                                                                order.created_at,
                                                            ),
                                                            'MMM dd, yyyy',
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Package className="h-4 w-4 text-muted-foreground" />
                                                            <span>
                                                                {
                                                                    order.items
                                                                        .length
                                                                }{' '}
                                                                item
                                                                {order.items
                                                                    .length !==
                                                                1
                                                                    ? 's'
                                                                    : ''}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <PriceDisplay
                                                            price={order.total}
                                                            currency={
                                                                order.currency
                                                            }
                                                            className="font-semibold"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={
                                                                statusConfig[
                                                                    order.status
                                                                ].variant
                                                            }
                                                        >
                                                            {
                                                                statusConfig[
                                                                    order.status
                                                                ].label
                                                            }
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            asChild
                                                            variant="ghost"
                                                            size="sm"
                                                        >
                                                            <Link
                                                                href={`/orders/${order.id}`}
                                                            >
                                                                View Details
                                                                <ChevronRight className="ml-1 h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Mobile Card View */}
                                <div className="space-y-4 md:hidden">
                                    {orders.data.map((order) => (
                                        <Card key={order.id}>
                                            <CardContent className="p-4">
                                                <div className="space-y-3">
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <p className="font-mono text-sm font-medium">
                                                                {
                                                                    order.order_number
                                                                }
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {format(
                                                                    new Date(
                                                                        order.created_at,
                                                                    ),
                                                                    'MMM dd, yyyy',
                                                                )}
                                                            </p>
                                                        </div>
                                                        <Badge
                                                            variant={
                                                                statusConfig[
                                                                    order.status
                                                                ].variant
                                                            }
                                                        >
                                                            {
                                                                statusConfig[
                                                                    order.status
                                                                ].label
                                                            }
                                                        </Badge>
                                                    </div>

                                                    <div className="flex items-center justify-between border-t pt-3">
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            <Package className="h-4 w-4" />
                                                            <span>
                                                                {
                                                                    order.items
                                                                        .length
                                                                }{' '}
                                                                item
                                                                {order.items
                                                                    .length !==
                                                                1
                                                                    ? 's'
                                                                    : ''}
                                                            </span>
                                                        </div>
                                                        <PriceDisplay
                                                            price={order.total}
                                                            currency={
                                                                order.currency
                                                            }
                                                            className="font-semibold"
                                                        />
                                                    </div>

                                                    <Button
                                                        asChild
                                                        variant="outline"
                                                        size="sm"
                                                        className="w-full"
                                                    >
                                                        <Link
                                                            href={`/orders/${order.id}`}
                                                        >
                                                            View Details
                                                            <ChevronRight className="ml-1 h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {orders.meta && orders.meta.last_page > 1 && (
                                    <div className="flex items-center justify-between border-t pt-4">
                                        <p className="text-sm text-muted-foreground">
                                            Showing {orders.data.length} of{' '}
                                            {totalOrders} orders
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    !orders.links?.prev ||
                                                    (orders.meta
                                                        ?.current_page ?? 1) ===
                                                        1
                                                }
                                                asChild={!!orders.links?.prev}
                                            >
                                                {orders.links?.prev ? (
                                                    <Link
                                                        href={orders.links.prev}
                                                    >
                                                        Previous
                                                    </Link>
                                                ) : (
                                                    <span>Previous</span>
                                                )}
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    !orders.links?.next ||
                                                    (orders.meta
                                                        ?.current_page ?? 1) ===
                                                        (orders.meta
                                                            ?.last_page ?? 1)
                                                }
                                                asChild={!!orders.links?.next}
                                            >
                                                {orders.links?.next ? (
                                                    <Link
                                                        href={orders.links.next}
                                                    >
                                                        Next
                                                    </Link>
                                                ) : (
                                                    <span>Next</span>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
