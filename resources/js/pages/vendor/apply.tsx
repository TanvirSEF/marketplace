import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { Auth } from '@/types';
import { Head, router } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Loader2, Store } from 'lucide-react';
import { useState } from 'react';

interface BecomeSellerProps {
    auth: Auth;
}

export default function BecomeSeller({ auth }: BecomeSellerProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const data = {
            display_name: formData.get('display_name') as string,
            company_name: formData.get('company_name') as string,
            country: formData.get('country') as string,
            bio: formData.get('bio') as string,
            website: formData.get('website') as string,
            terms_accepted: formData.get('terms_accepted') === 'on',
        };

        try {
            const response = await fetch('/api/seller/apply', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Failed to submit application',
                );
            }

            setSuccess(true);
            // Redirect after 2 seconds
            setTimeout(() => {
                router.visit('/dashboard');
            }, 2000);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'An unexpected error occurred',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (success) {
        return (
            <AppLayout>
                <Head title="Application Submitted" />
                <div className="container mx-auto max-w-2xl px-4 py-16">
                    <Card>
                        <CardContent className="flex flex-col items-center py-16">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                                <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
                            </div>
                            <h2 className="mt-6 text-2xl font-bold">
                                Application Submitted!
                            </h2>
                            <p className="mt-2 text-center text-muted-foreground">
                                Your seller application has been received. We'll
                                review it and get back to you within 2-3
                                business days.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <Head title="Become a Seller" />

            <div className="container mx-auto max-w-3xl px-4 py-8">
                {/* Header */}
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                        <Store className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-3xl font-bold">Become a Seller</h1>
                    <p className="mt-2 text-muted-foreground">
                        Start selling your digital products on our marketplace
                    </p>
                </div>

                {/* Benefits */}
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>Why Sell With Us?</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2 text-sm">
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                                <span>
                                    Reach thousands of potential customers
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                                <span>
                                    Secure payment processing and instant
                                    payouts
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                                <span>
                                    Comprehensive analytics and sales tracking
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                                <span>Dedicated seller support</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>

                {/* Application Form */}
                <Card>
                    <CardHeader>
                        <CardTitle>Seller Application</CardTitle>
                        <CardDescription>
                            Fill out the form below to apply as a seller
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {error && (
                            <Alert variant="destructive" className="mb-6">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Display Name */}
                            <div className="space-y-2">
                                <Label htmlFor="display_name">
                                    Display Name
                                </Label>
                                <Input
                                    id="display_name"
                                    name="display_name"
                                    defaultValue={auth.user?.name}
                                    placeholder="Your store name"
                                />
                                <p className="text-xs text-muted-foreground">
                                    This is how your store will appear to
                                    customers
                                </p>
                            </div>

                            {/* Company Name */}
                            <div className="space-y-2">
                                <Label htmlFor="company_name">
                                    Company Name (Optional)
                                </Label>
                                <Input
                                    id="company_name"
                                    name="company_name"
                                    placeholder="Your company name"
                                />
                            </div>

                            {/* Country */}
                            <div className="space-y-2">
                                <Label htmlFor="country">
                                    Country{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="country"
                                    name="country"
                                    required
                                    placeholder="United States"
                                />
                            </div>

                            {/* Bio */}
                            <div className="space-y-2">
                                <Label htmlFor="bio">Bio (Optional)</Label>
                                <Textarea
                                    id="bio"
                                    name="bio"
                                    rows={4}
                                    placeholder="Tell us about yourself and what you'll be selling..."
                                    maxLength={1000}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Maximum 1000 characters
                                </p>
                            </div>

                            {/* Website */}
                            <div className="space-y-2">
                                <Label htmlFor="website">
                                    Website (Optional)
                                </Label>
                                <Input
                                    id="website"
                                    name="website"
                                    type="url"
                                    placeholder="https://yourwebsite.com"
                                />
                            </div>

                            {/* Terms */}
                            <div className="flex items-start space-x-3 rounded-md border p-4">
                                <Checkbox
                                    id="terms_accepted"
                                    name="terms_accepted"
                                    required
                                />
                                <Label
                                    htmlFor="terms_accepted"
                                    className="text-sm leading-relaxed"
                                >
                                    I agree to the{' '}
                                    <a
                                        href="/terms"
                                        className="font-medium text-primary underline-offset-4 hover:underline"
                                        target="_blank"
                                    >
                                        Terms of Service
                                    </a>{' '}
                                    and{' '}
                                    <a
                                        href="/seller-policy"
                                        className="font-medium text-primary underline-offset-4 hover:underline"
                                        target="_blank"
                                    >
                                        Seller Policy
                                    </a>
                                    <span className="text-red-500">*</span>
                                </Label>
                            </div>

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                className="w-full"
                                size="lg"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    'Submit Application'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
