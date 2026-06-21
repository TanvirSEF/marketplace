import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { index as sellerSalesIndex } from '@/routes/seller/sales';
import {
    create as createProduct,
    index as sellerProductsIndex,
} from '@/routes/seller/products';
import type { Auth, SellerDashboardMetrics, SellerProfile } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    DollarSign,
    Package,
    Percent,
    Receipt,
    ShoppingCart,
    TrendingUp,
    Wallet,
} from 'lucide-react';

interface SellerDashboardProps {
    auth: Auth;
    profile: SellerProfile;
    metrics: SellerDashboardMetrics;
    flash?: {
        success?: string;
        error?: string;
        info?: string;
        warning?: string;
    };
}

export default function SellerDashboard({
    auth,
    profile,
    metrics,
}: SellerDashboardProps) {
    const page = usePage();
    const flash = (page.props as Record<string, unknown>)
        .flash as SellerDashboardProps['flash'];

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount / 100);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <AppLayout>
            <Head title="Seller Dashboard" />

            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold">Seller Dashboard</h1>
                    <p className="mt-2 text-muted-foreground">
                        Welcome back, {profile.display_name || auth.user?.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Member since {formatDate(metrics.member_since)}
                    </p>
                </div>

                {/* Flash Messages */}
                {flash?.error && (
                    <Alert variant="destructive" className="mb-6">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{flash.error}</AlertDescription>
                    </Alert>
                )}
                {flash?.success && (
                    <Alert className="mb-6 border-green-500 bg-green-50 dark:bg-green-950">
                        <AlertDescription className="text-green-900 dark:text-green-100">
                            {flash.success}
                        </AlertDescription>
                    </Alert>
                )}
                {flash?.info && (
                    <Alert className="mb-6">
                        <AlertDescription>{flash.info}</AlertDescription>
                    </Alert>
                )}
                {flash?.warning && (
                    <Alert className="mb-6 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
                        <AlertDescription className="text-yellow-900 dark:text-yellow-100">
                            {flash.warning}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Commission Info Banner */}
                <div className="mb-6 rounded-lg border bg-muted/50 p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Percent className="h-4 w-4" />
                        <span>
                            Platform commission rate:{' '}
                            <strong>{metrics.commission_percentage}%</strong>
                        </span>
                    </div>
                </div>

                {/* Metrics Grid */}
                <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {/* Net Earnings */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Net Earnings
                            </CardTitle>
                            <Wallet className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {formatCurrency(metrics.net_revenue)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                After platform fees
                            </p>
                        </CardContent>
                    </Card>

                    {/* Gross Revenue */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Gross Revenue
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatCurrency(metrics.gross_revenue)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Total sales value
                            </p>
                        </CardContent>
                    </Card>

                    {/* Platform Fees */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Platform Fees
                            </CardTitle>
                            <Receipt className="h-4 w-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-500">
                                {formatCurrency(metrics.platform_fees)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {metrics.commission_percentage}% commission
                            </p>
                        </CardContent>
                    </Card>

                    {/* Total Orders */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Orders
                            </CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {metrics.total_orders}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {metrics.total_sales} items sold
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Secondary Metrics */}
                <div className="mb-8 grid gap-4 md:grid-cols-2">
                    {/* Products */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Active Products
                            </CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {metrics.products_count}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Listed products
                            </p>
                        </CardContent>
                    </Card>

                    {/* Recent Sales */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Recent Sales (30d)
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {metrics.recent_sales_30d}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Last 30 days
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <Link href={createProduct.url()}>
                        <Card className="cursor-pointer transition-colors hover:border-primary">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Add New Product
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    Upload and list a new digital product for
                                    sale
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href={sellerProductsIndex.url()}>
                        <Card className="cursor-pointer transition-colors hover:border-primary">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Manage Products
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    View and edit your existing products
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href={sellerSalesIndex.url()}>
                        <Card className="cursor-pointer transition-colors hover:border-primary">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    View Sales
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    Track your sales and customer orders
                                </p>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {/* Profile Status */}
                {profile.status === 'pending' && (
                    <Card className="mt-8 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
                        <CardHeader>
                            <CardTitle>Application Pending</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm">
                                Your seller application is currently under
                                review. You'll be notified once it's approved.
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
