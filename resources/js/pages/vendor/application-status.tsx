import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { Auth } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { AlertCircle, Clock, Store } from 'lucide-react';

interface SellerProfile {
    id: number;
    user_id: number;
    display_name: string;
    company_name: string | null;
    country: string;
    bio: string | null;
    website: string | null;
    status: 'pending' | 'approved' | 'rejected';
    created_at: string;
    updated_at: string;
}

interface ApplicationStatusProps {
    auth: Auth;
    profile: SellerProfile;
}

export default function ApplicationStatus({ profile }: ApplicationStatusProps) {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved':
                return 'text-green-600 dark:text-green-400';
            case 'rejected':
                return 'text-red-600 dark:text-red-400';
            default:
                return 'text-yellow-600 dark:text-yellow-400';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
                return <Clock className="h-12 w-12" />;
            case 'approved':
                return <Store className="h-12 w-12" />;
            default:
                return <AlertCircle className="h-12 w-12" />;
        }
    };

    const getStatusMessage = (status: string) => {
        switch (status) {
            case 'approved':
                return {
                    title: 'Application Approved!',
                    description:
                        'Congratulations! Your seller application has been approved. You can now start selling on our marketplace.',
                };
            case 'rejected':
                return {
                    title: 'Application Not Approved',
                    description:
                        "We're sorry, but your seller application was not approved at this time. Please contact support for more information.",
                };
            default:
                return {
                    title: 'Application Under Review',
                    description:
                        "Your seller application is currently being reviewed. We'll notify you once a decision has been made. This typically takes 2-3 business days.",
                };
        }
    };

    const statusInfo = getStatusMessage(profile.status);

    return (
        <AppLayout>
            <Head title="Seller Application Status" />

            <div className="container mx-auto max-w-2xl px-4 py-16">
                <Card>
                    <CardContent className="flex flex-col items-center py-16">
                        <div
                            className={`flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 ${getStatusColor(profile.status)}`}
                        >
                            {getStatusIcon(profile.status)}
                        </div>
                        <h2 className="mt-6 text-2xl font-bold">
                            {statusInfo.title}
                        </h2>
                        <p className="mt-2 text-center text-muted-foreground">
                            {statusInfo.description}
                        </p>

                        <div className="mt-8 w-full space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Application Details
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Display Name:
                                        </span>
                                        <span className="font-medium">
                                            {profile.display_name}
                                        </span>
                                    </div>
                                    {profile.company_name && (
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Company:
                                            </span>
                                            <span className="font-medium">
                                                {profile.company_name}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Country:
                                        </span>
                                        <span className="font-medium">
                                            {profile.country}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Status:
                                        </span>
                                        <span
                                            className={`font-medium capitalize ${getStatusColor(profile.status)}`}
                                        >
                                            {profile.status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Submitted:
                                        </span>
                                        <span className="font-medium">
                                            {new Date(
                                                profile.created_at,
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="mt-8 flex gap-4">
                            <Button asChild variant="outline">
                                <Link href="/dashboard">Back to Dashboard</Link>
                            </Button>
                            {profile.status === 'approved' && (
                                <Button asChild>
                                    <Link href="/vendor/dashboard">
                                        Go to Seller Dashboard
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
