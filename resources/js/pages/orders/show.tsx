import { PriceDisplay } from '@/components/price-display';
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
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, DownloadUrlResponse } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { format } from 'date-fns';
import {
    AlertCircle,
    Check,
    Copy,
    Download,
    FileArchive,
    Loader2,
} from 'lucide-react';
import { useState } from 'react';

interface OrderItem {
    id: number;
    product_id: number;
    product_title: string;
    product_slug: string;
    product_image_url: string;
    product_version: string;
    price: number;
    quantity: number;
    currency: string;
    seller_name: string;
    license_key: string;
    license_activated_at: string | null;
    purchase_code: string;
    license_type: 'regular' | 'extended';
    support_until: string | null;
    is_downloadable: boolean;
    download_count: number;
    download_limit: number | null;
    download_expires_at: string | null;
}

interface Order {
    id: number;
    order_number: string;
    subtotal: number;
    tax: number;
    total: number;
    currency: string;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
    payment_method: string;
    billing_name: string;
    billing_email: string;
    created_at: string;
    paid_at: string | null;
    items: OrderItem[];
}

interface OrderShowProps {
    order: Order;
}

const statusConfig = {
    pending: {
        label: 'Pending',
        variant: 'secondary' as const,
        description: 'Your order is being processed',
    },
    processing: {
        label: 'Processing',
        variant: 'default' as const,
        description: 'Payment is being verified',
    },
    completed: {
        label: 'Completed',
        variant: 'default' as const,
        description: 'Your order is complete and ready to download',
    },
    failed: {
        label: 'Failed',
        variant: 'destructive' as const,
        description: 'Payment failed. Please contact support',
    },
    refunded: {
        label: 'Refunded',
        variant: 'outline' as const,
        description: 'This order has been refunded',
    },
};

function DownloadButton({ item }: { item: OrderItem }) {
    const [isDownloading, setIsDownloading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const canDownload =
        item.is_downloadable &&
        (!item.download_limit || item.download_count < item.download_limit) &&
        (!item.download_expires_at ||
            new Date(item.download_expires_at) > new Date());

    const handleDownload = async () => {
        if (!canDownload) return;

        setIsDownloading(true);
        setError(null);

        try {
            // Generate download URL
            const response = await fetch(`/order-items/${item.id}/download`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Failed to generate download link',
                );
            }

            const downloadData: DownloadUrlResponse = result.data;

            // Open download URL in new window
            window.open(downloadData.url, '_blank');
        } catch (err) {
            console.error('Download error:', err);
            setError(
                err instanceof Error ? err.message : 'Failed to download file',
            );
        } finally {
            setIsDownloading(false);
        }
    };

    if (!item.is_downloadable) {
        return (
            <Button variant="outline" size="sm" disabled>
                Not Available
            </Button>
        );
    }

    if (item.download_limit && item.download_count >= item.download_limit) {
        return (
            <Alert variant="destructive" className="mt-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                    Download limit reached ({item.download_count}/
                    {item.download_limit})
                </AlertDescription>
            </Alert>
        );
    }

    if (
        item.download_expires_at &&
        new Date(item.download_expires_at) < new Date()
    ) {
        return (
            <Alert variant="destructive" className="mt-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                    Download link expired
                </AlertDescription>
            </Alert>
        );
    }

    return (
        <div className="space-y-2">
            <Button
                onClick={handleDownload}
                disabled={isDownloading || !canDownload}
                size="sm"
                className="w-full"
            >
                {isDownloading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Preparing...
                    </>
                ) : (
                    <>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                    </>
                )}
            </Button>
            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                        {error}
                    </AlertDescription>
                </Alert>
            )}
            {item.download_count > 0 && (
                <p className="text-center text-xs text-muted-foreground">
                    Downloaded {item.download_count} time
                    {item.download_count !== 1 ? 's' : ''}
                    {item.download_limit &&
                        ` (${item.download_limit - item.download_count} remaining)`}
                </p>
            )}
        </div>
    );
}

export default function OrderShow({ order }: OrderShowProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'My Orders',
            href: '/orders',
        },
        {
            title: order.order_number,
            href: `/orders/${order.id}`,
        },
    ];

    const isCompleted = order.status === 'completed';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Order ${order.order_number}`} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Order {order.order_number}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Placed on{' '}
                            {format(new Date(order.created_at), 'MMMM d, yyyy')}
                        </p>
                    </div>
                    <Badge
                        variant={statusConfig[order.status].variant}
                        className="w-fit"
                    >
                        {statusConfig[order.status].label}
                    </Badge>
                </div>

                {/* Status Alert */}
                <Alert>
                    {isCompleted ? (
                        <Check className="h-4 w-4" />
                    ) : (
                        <AlertCircle className="h-4 w-4" />
                    )}
                    <AlertDescription>
                        {statusConfig[order.status].description}
                    </AlertDescription>
                </Alert>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Order Items */}
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Items</CardTitle>
                                <CardDescription>
                                    {order.items.length} product
                                    {order.items.length !== 1 ? 's' : ''}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {order.items.map((item, index) => (
                                        <div key={item.id}>
                                            {index > 0 && <Separator />}
                                            <div className="flex gap-4 pt-4">
                                                {/* Product Image */}
                                                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border">
                                                    <img
                                                        src={
                                                            item.product_image_url
                                                        }
                                                        alt={item.product_title}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>

                                                {/* Product Details */}
                                                <div className="flex flex-1 flex-col gap-2">
                                                    <div className="flex-1">
                                                        <Link
                                                            href={`/products/${item.product_slug}`}
                                                            className="font-semibold hover:underline"
                                                        >
                                                            {item.product_title}
                                                        </Link>
                                                        <p className="text-sm text-muted-foreground">
                                                            by{' '}
                                                            {item.seller_name}
                                                        </p>
                                                        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                                                            <FileArchive className="h-3 w-3" />
                                                            <span>
                                                                Version{' '}
                                                                {
                                                                    item.product_version
                                                                }
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        <PriceDisplay
                                                            price={item.price}
                                                            currency={
                                                                item.currency
                                                            }
                                                            className="font-semibold"
                                                        />
                                                        {isCompleted && (
                                                            <DownloadButton
                                                                item={item}
                                                            />
                                                        )}
                                                    </div>

                                                    {/* License Key */}
                                                    {item.license_key && (
                                                        <div className="rounded-md bg-muted p-3">
                                                            <p className="text-xs font-medium text-muted-foreground">
                                                                License Key
                                                            </p>
                                                            <p className="font-mono text-sm">
                                                                {
                                                                    item.license_key
                                                                }
                                                            </p>
                                                        </div>
                                                    )}

                                                    {/* Purchase Code */}
                                                    {item.purchase_code && (
                                                        <div className="rounded-md bg-primary/10 p-3">
                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <p className="text-xs font-medium text-muted-foreground">
                                                                        Purchase Code
                                                                    </p>
                                                                    <p className="font-mono text-sm">
                                                                        {item.purchase_code}
                                                                    </p>
                                                                </div>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => {
                                                                        navigator.clipboard.writeText(item.purchase_code);
                                                                    }}
                                                                    className="shrink-0"
                                                                >
                                                                    <Copy className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                            <div className="mt-2 flex items-center gap-2">
                                                                <Badge variant={item.license_type === 'extended' ? 'default' : 'secondary'} className="text-xs">
                                                                    {item.license_type === 'extended' ? 'Extended' : 'Regular'}
                                                                </Badge>
                                                                {item.support_until && (
                                                                    <span className="text-xs text-muted-foreground">
                                                                        Support until {new Date(item.support_until).toLocaleDateString()}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Order Summary */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Subtotal
                                        </span>
                                        <PriceDisplay
                                            price={order.subtotal}
                                            currency={order.currency}
                                        />
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Tax
                                        </span>
                                        <PriceDisplay
                                            price={order.tax}
                                            currency={order.currency}
                                        />
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between font-semibold">
                                        <span>Total</span>
                                        <PriceDisplay
                                            price={order.total}
                                            currency={order.currency}
                                            className="text-lg"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Billing Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div>
                                    <p className="font-medium">
                                        {order.billing_name}
                                    </p>
                                    <p className="text-muted-foreground">
                                        {order.billing_email}
                                    </p>
                                </div>
                                <Separator />
                                <div>
                                    <p className="text-muted-foreground">
                                        Payment Method
                                    </p>
                                    <p className="font-medium capitalize">
                                        {order.payment_method}
                                    </p>
                                </div>
                                {order.paid_at && (
                                    <div>
                                        <p className="text-muted-foreground">
                                            Paid At
                                        </p>
                                        <p className="font-medium">
                                            {format(
                                                new Date(order.paid_at),
                                                'MMM d, yyyy h:mm a',
                                            )}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
