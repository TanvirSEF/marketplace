import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { XCircle } from 'lucide-react';

export default function PaymentCancel() {
    return (
        <AppLayout>
            <Head title="Payment Cancelled" />

            <div className="container mx-auto max-w-2xl px-4 py-8">
                <Card>
                    <CardHeader className="text-center">
                        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900">
                            <XCircle className="h-12 w-12 text-orange-600 dark:text-orange-400" />
                        </div>
                        <CardTitle className="text-2xl font-bold">
                            Payment Cancelled
                        </CardTitle>
                        <p className="text-muted-foreground">
                            Your payment was not completed
                        </p>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        <div className="rounded-md bg-orange-50 p-4 text-sm text-orange-900 dark:bg-orange-950 dark:text-orange-100">
                            <p className="font-medium">What happened?</p>
                            <p className="mt-1">
                                You cancelled the payment process or closed the
                                payment page before completing your purchase.
                            </p>
                        </div>

                        <div className="space-y-2 text-sm text-muted-foreground">
                            <p>
                                Your order is still pending and hasn't been
                                processed.
                            </p>
                            <p>
                                You can return to checkout to complete your
                                purchase, or continue shopping.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Button asChild className="flex-1">
                                <Link href="/checkout">Return to Checkout</Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="flex-1"
                            >
                                <Link href="/products">Continue Shopping</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
