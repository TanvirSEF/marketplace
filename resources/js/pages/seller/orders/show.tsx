import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { format } from 'date-fns';
import { ArrowLeft, Package } from 'lucide-react';

interface OrderItem {
    id: number;
    product_id: number;
    product: {
        title: string;
        slug: string;
        main_image_url: string | null;
    };
    price: number;
    quantity: number;
    currency: string;
}

interface Order {
    id: number;
    order_number: string;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
    total: number;
    currency: string;
    created_at: string;
    updated_at: string;
    items: OrderItem[];
}

interface SellerOrderShowProps {
    order: Order;
}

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

const breadcrumbs = (orderId: number): BreadcrumbItem[] => [
    {
        title: 'Seller Dashboard',
        href: '/seller/dashboard',
    },
    {
        title: 'Sales',
        href: '/seller/sales',
    },
    {
        title: `Order ${orderId}`,
        href: `/seller/sales/${orderId}`,
    },
];

export default function SellerOrderShow({ order }: SellerOrderShowProps) {
    const formatPrice = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };

    const status = statusConfig[order.status];

    return (
        <AppLayout breadcrumbs={breadcrumbs(order.id)}>
            <Head title={`Order ${order.order_number}`} />

            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/seller/sales"
                        className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Sales
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">
                                Order {order.order_number}
                            </h1>
                            <p className="mt-1 text-muted-foreground">
                                Placed on{' '}
                                {format(
                                    new Date(order.created_at),
                                    'MMMM d, yyyy',
                                )}
                            </p>
                        </div>
                        <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Order Items */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Items</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {order.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center gap-4 rounded-lg border p-4"
                                        >
                                            <div className="flex h-16 w-16 items-center justify-center rounded-md bg-muted">
                                                {item.product
                                                    .main_image_url ? (
                                                    <img
                                                        src={
                                                            item.product
                                                                .main_image_url
                                                        }
                                                        alt={
                                                            item.product.title
                                                        }
                                                        className="h-full w-full rounded-md object-cover"
                                                    />
                                                ) : (
                                                    <Package className="h-8 w-8 text-muted-foreground" />
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <Link
                                                    href={`/products/${item.product.slug}`}
                                                    className="font-medium hover:text-primary"
                                                >
                                                    {item.product.title}
                                                </Link>
                                                <p className="text-sm text-muted-foreground">
                                                    Quantity: {item.quantity}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-medium">
                                                    {formatPrice(
                                                        item.price,
                                                        order.currency,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Order Summary */}
                    <div>
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Order ID
                                    </span>
                                    <span>#{order.id}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Order Number
                                    </span>
                                    <span>{order.order_number}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Status
                                    </span>
                                    <Badge variant={status.variant}>
                                        {status.label}
                                    </Badge>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Date
                                    </span>
                                    <span>
                                        {format(
                                            new Date(order.created_at),
                                            'MMM d, yyyy',
                                        )}
                                    </span>
                                </div>
                                <Separator />
                                <div className="flex justify-between">
                                    <span className="font-medium">Total</span>
                                    <span className="font-medium">
                                        {formatPrice(
                                            order.total,
                                            order.currency,
                                        )}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
