import { PriceDisplay } from '@/components/price-display';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/cart-context';
import AppLayout from '@/layouts/app-layout';
import { Auth } from '@/types/index.d';
import { Head, router } from '@inertiajs/react';
import {
    CheckCircle2,
    CreditCard,
    Loader2,
    Lock,
    ShoppingBag,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface PaymentGateway {
    id: string;
    name: string;
    description: string;
}

interface PaymentConfig {
    gateways: PaymentGateway[];
    currency: string;
    default_gateway: string | null;
}

interface CheckoutProps {
    auth: Auth;
    paymentConfig?: PaymentConfig;
}

const PAYMENT_SESSION_ENDPOINTS: Record<string, string> = {
    stripe: '/api/payment/create-session',
    wompi: '/api/payment/wompi/create-session',
};

function getCsrfToken(): string {
    return (
        document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content') || ''
    );
}

export default function Checkout({ auth, paymentConfig }: CheckoutProps) {
    const { items, itemCount, subtotal, clearCart } = useCart();
    const [isProcessing, setIsProcessing] = useState(false);
    const [isCreatingSession, setIsCreatingSession] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedGateway, setSelectedGateway] = useState<string>(
        paymentConfig?.default_gateway || '',
    );

    const gateways = paymentConfig?.gateways ?? [];
    const currency = paymentConfig?.currency ?? 'USD';

    useEffect(() => {
        if (items.length === 0) {
            router.visit('/products');
        }
    }, [items.length]);

    const taxRate = 0.1;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    const handlePlaceOrder = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsProcessing(true);
        setError(null);

        const formData = new FormData(e.currentTarget);

        const orderData = {
            items: items.map((item) => ({
                product_id: item.product.id,
                quantity: item.quantity,
                price: item.product.price,
            })),
            billing: {
                name: formData.get('name') as string,
                email: formData.get('email') as string,
                address: formData.get('address') as string,
                city: formData.get('city') as string,
                state: formData.get('state') as string,
                postal_code: formData.get('postal_code') as string,
                country: formData.get('country') as string,
            },
            terms_accepted: formData.get('terms') === 'on',
            metadata: {
                user_agent: navigator.userAgent,
                checkout_completed_at: new Date().toISOString(),
                payment_gateway: selectedGateway,
            },
        };

        try {
            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(orderData),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Failed to process checkout');
            }

            const sessionEndpoint = PAYMENT_SESSION_ENDPOINTS[selectedGateway];
            if (!sessionEndpoint) {
                throw new Error(
                    'No payment gateway selected. Please select a payment method.',
                );
            }

            setIsCreatingSession(true);
            const paymentResponse = await fetch(sessionEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    order_id: result.data.order_id,
                }),
            });

            const paymentResult = await paymentResponse.json();

            if (!paymentResponse.ok || !paymentResult.success) {
                throw new Error(
                    paymentResult.message || 'Failed to create payment session',
                );
            }

            clearCart();

            if (selectedGateway === 'wompi' && paymentResult.data.form_params) {
                const form = document.createElement('form');
                form.method = 'GET';
                form.action = 'https://checkout.wompi.co/p/';
                const params = paymentResult.data.form_params as Record<
                    string,
                    string
                >;
                for (const [key, value] of Object.entries(params)) {
                    const input = document.createElement('input');
                    input.type = 'hidden';
                    input.name = key;
                    input.value = value;
                    form.appendChild(input);
                }
                document.body.appendChild(form);
                form.submit();
            } else {
                window.location.href = paymentResult.data.url;
            }
        } catch (err) {
            console.error('Checkout error:', err);
            setError(
                err instanceof Error
                    ? err.message
                    : 'An unexpected error occurred',
            );
            setIsProcessing(false);
            setIsCreatingSession(false);

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    if (items.length === 0) {
        return null;
    }

    return (
        <AppLayout>
            <Head title="Checkout" />

            <div className="container mx-auto max-w-7xl px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Checkout
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Complete your purchase securely
                    </p>
                </div>

                <Alert className="mb-8 border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950">
                    <Lock className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <AlertDescription className="text-green-900 dark:text-green-100">
                        Your payment information is encrypted and secure
                    </AlertDescription>
                </Alert>

                {error && (
                    <Alert variant="destructive" className="mb-8">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                <form onSubmit={handlePlaceOrder}>
                    <div className="grid gap-8 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Contact Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">
                                                Full Name *
                                            </Label>
                                            <Input
                                                id="name"
                                                name="name"
                                                defaultValue={
                                                    auth.user?.name || ''
                                                }
                                                required
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">
                                                Email Address *
                                            </Label>
                                            <Input
                                                id="email"
                                                name="email"
                                                type="email"
                                                defaultValue={
                                                    auth.user?.email || ''
                                                }
                                                required
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Billing Address</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="address">
                                            Street Address *
                                        </Label>
                                        <Input
                                            id="address"
                                            name="address"
                                            required
                                            placeholder="123 Main Street"
                                        />
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="city">City *</Label>
                                            <Input
                                                id="city"
                                                name="city"
                                                required
                                                placeholder="New York"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="state">
                                                State/Province *
                                            </Label>
                                            <Input
                                                id="state"
                                                name="state"
                                                required
                                                placeholder="NY"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="postal_code">
                                                Postal Code *
                                            </Label>
                                            <Input
                                                id="postal_code"
                                                name="postal_code"
                                                required
                                                placeholder="10001"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="country">
                                                Country *
                                            </Label>
                                            <Input
                                                id="country"
                                                name="country"
                                                required
                                                placeholder="United States"
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <CreditCard className="h-5 w-5" />
                                        Payment Method
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {gateways.length === 0 ? (
                                        <Alert>
                                            <AlertDescription>
                                                No payment gateways are
                                                currently configured. Please
                                                contact support.
                                            </AlertDescription>
                                        </Alert>
                                    ) : (
                                        <div className="grid gap-3">
                                            {gateways.map((gateway) => (
                                                <button
                                                    key={gateway.id}
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedGateway(
                                                            gateway.id,
                                                        )
                                                    }
                                                    className={`flex items-center gap-4 rounded-lg border-2 p-4 text-left transition-all ${
                                                        selectedGateway ===
                                                        gateway.id
                                                            ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                                            : 'border-muted hover:border-muted-foreground/30'
                                                    }`}
                                                >
                                                    <div
                                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                                            selectedGateway ===
                                                            gateway.id
                                                                ? 'border-primary bg-primary text-primary-foreground'
                                                                : 'border-muted-foreground/40'
                                                        }`}
                                                    >
                                                        {selectedGateway ===
                                                            gateway.id && (
                                                            <CheckCircle2 className="h-4 w-4" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm font-semibold">
                                                                {gateway.name}
                                                            </span>
                                                            <Badge
                                                                variant="secondary"
                                                                className="text-[10px]"
                                                            >
                                                                Secure
                                                            </Badge>
                                                        </div>
                                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                                            {
                                                                gateway.description
                                                            }
                                                        </p>
                                                    </div>
                                                    <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                                                </button>
                                            ))}

                                            <p className="mt-2 text-xs text-muted-foreground">
                                                You will be redirected to the
                                                payment provider's secure
                                                checkout page to complete your
                                                payment.
                                            </p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-start space-x-3">
                                        <Checkbox
                                            id="terms"
                                            name="terms"
                                            required
                                        />
                                        <Label
                                            htmlFor="terms"
                                            className="text-sm leading-relaxed"
                                        >
                                            I agree to the{' '}
                                            <a
                                                href="#"
                                                className="font-medium text-primary underline-offset-4 hover:underline"
                                            >
                                                Terms of Service
                                            </a>{' '}
                                            and{' '}
                                            <a
                                                href="#"
                                                className="font-medium text-primary underline-offset-4 hover:underline"
                                            >
                                                Refund Policy
                                            </a>
                                        </Label>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="lg:col-span-1">
                            <Card className="sticky top-8">
                                <CardHeader>
                                    <CardTitle>Order Summary</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-3">
                                        {items.map((item) => (
                                            <div
                                                key={item.product.id}
                                                className="flex gap-3"
                                            >
                                                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border">
                                                    <img
                                                        src={
                                                            item.product
                                                                .main_image_url
                                                        }
                                                        alt={item.product.title}
                                                        className="h-full w-full object-cover"
                                                    />
                                                    <Badge
                                                        className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs"
                                                        variant="secondary"
                                                    >
                                                        {item.quantity}
                                                    </Badge>
                                                </div>
                                                <div className="flex flex-1 flex-col justify-between">
                                                    <div>
                                                        <p className="text-sm leading-snug font-medium">
                                                            {item.product.title}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            by{' '}
                                                            {
                                                                item.product
                                                                    .seller.name
                                                            }
                                                        </p>
                                                    </div>
                                                    <PriceDisplay
                                                        price={
                                                            item.product.price *
                                                            item.quantity
                                                        }
                                                        currency={
                                                            item.product
                                                                .currency
                                                        }
                                                        className="text-sm font-semibold"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <Separator />

                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Subtotal ({itemCount}{' '}
                                                {itemCount === 1
                                                    ? 'item'
                                                    : 'items'}
                                                )
                                            </span>
                                            <PriceDisplay
                                                price={subtotal}
                                                currency={currency}
                                                className="font-medium"
                                            />
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Tax (10%)
                                            </span>
                                            <PriceDisplay
                                                price={tax}
                                                currency={currency}
                                                className="font-medium"
                                            />
                                        </div>
                                        <Separator />
                                        <div className="flex justify-between text-base font-bold">
                                            <span>Total</span>
                                            <PriceDisplay
                                                price={total}
                                                currency={currency}
                                                className="text-lg"
                                            />
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full"
                                        size="lg"
                                        disabled={
                                            isProcessing ||
                                            isCreatingSession ||
                                            !selectedGateway
                                        }
                                    >
                                        {isCreatingSession ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Redirecting to payment...
                                            </>
                                        ) : isProcessing ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Creating order...
                                            </>
                                        ) : (
                                            <>
                                                <ShoppingBag className="mr-2 h-4 w-4" />
                                                Place Order
                                            </>
                                        )}
                                    </Button>

                                    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                                        <Lock className="h-3 w-3" />
                                        <span>Secure Checkout</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
