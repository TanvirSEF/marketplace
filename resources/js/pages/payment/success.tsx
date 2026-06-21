import { PriceDisplay } from '@/components/price-display';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { index as ordersIndex } from '@/routes/orders';
import { list as productsList } from '@/routes/products';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';

interface SuccessProps {
    session?: {
        id: string;
        payment_status: string;
        customer_email: string;
        amount_total: number;
        currency: string;
    };
    order?: {
        id: number;
        order_number: string;
        total: number;
        currency: string;
        status: string;
    };
    error?: string;
}

export default function PaymentSuccess({
    session,
    order,
    error,
}: SuccessProps) {
    return (
        <AppLayout>
            <Head title="Payment Successful" />

            <div className="container mx-auto max-w-2xl px-4 py-8">
                <Card>
                    <CardHeader className="text-center">
                        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                            <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
                        </div>
                        <CardTitle className="text-2xl font-bold">
                            Payment Successful!
                        </CardTitle>
                        <p className="text-muted-foreground">
                            Thank you for your purchase
                        </p>
                    </CardHeader>

                    {error ? (
                        <CardContent>
                            <div className="rounded-md bg-red-50 p-4 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                                {error}
                            </div>
                        </CardContent>
                    ) : (
                        <CardContent className="space-y-6">
                            {order && (
                                <>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Order Number
                                            </span>
                                            <span className="font-mono font-medium">
                                                {order.order_number}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Order Status
                                            </span>
                                            <span className="font-medium capitalize">
                                                {order.status}
                                            </span>
                                        </div>
                                        {session && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-muted-foreground">
                                                    Payment Status
                                                </span>
                                                <span className="font-medium capitalize">
                                                    {session.payment_status}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <Separator />

                                    <div className="flex justify-between">
                                        <span className="text-base font-medium">
                                            Total Paid
                                        </span>
                                        <PriceDisplay
                                            price={order.total}
                                            currency={order.currency}
                                            className="text-lg font-bold"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="rounded-md bg-blue-50 p-4 text-sm text-blue-900 dark:bg-blue-950 dark:text-blue-100">
                                <p className="font-medium">What's next?</p>
                                <p className="mt-1">
                                    You'll receive an email confirmation shortly
                                    with your order details and download links.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Button asChild className="flex-1">
                                    <Link href={ordersIndex().url}>
                                        View My Purchases
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="flex-1"
                                >
                                    <Link href={productsList().url}>
                                        Continue Shopping
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}
