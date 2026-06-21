import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { dashboard, home } from '@/routes';
import { apply as becomeSeller } from '@/routes/seller';
import {
    type BreadcrumbItem,
    type DashboardData,
    type SharedData,
} from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { format } from 'date-fns';
import {
    ArrowRight,
    DollarSign,
    Download,
    Package,
    ShoppingBag,
    TrendingUp,
    Users,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

interface DashboardPageProps {
    stats: DashboardData['stats'];
    recent_orders: DashboardData['recent_orders'];
}

// Status badge configuration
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
        variant: 'secondary' as const,
    },
};

export default function Dashboard({
    stats,
    recent_orders,
}: DashboardPageProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user;
    const isSeller = auth.seller.is_approved;

    // Use backend data directly
    const recentOrders = recent_orders || [];

    const formatPrice = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                {/* Welcome Section */}
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight">
                        Welcome back, {user?.name}!
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Here's an overview of your marketplace activity
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    {/* Total Orders */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Orders
                            </CardTitle>
                            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.total_orders}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                All-time purchases
                            </p>
                        </CardContent>
                    </Card>

                    {/* Total Spent */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Spent
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatPrice(stats.total_spent, stats.currency)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Lifetime investment
                            </p>
                        </CardContent>
                    </Card>

                    {/* Downloads Available */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Downloads
                            </CardTitle>
                            <Download className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.downloads_available}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Products ready to download
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Grid */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Recent Orders - Takes 2 columns on large screens */}
                    <div className="space-y-4 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle>Recent Orders</CardTitle>
                                        <CardDescription>
                                            Your latest purchases
                                        </CardDescription>
                                    </div>
                                    <Link href="/orders">
                                        <Button variant="ghost" size="sm">
                                            View All
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {recentOrders.length > 0 ? (
                                    <div className="space-y-4">
                                        {recentOrders.map((order) => (
                                            <div
                                                key={order.id}
                                                className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                                            >
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-medium">
                                                            {order.order_number}
                                                        </p>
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
                                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                        <span>
                                                            {format(
                                                                new Date(
                                                                    order.created_at,
                                                                ),
                                                                'MMM d, yyyy',
                                                            )}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Package className="h-3 w-3" />
                                                            {order.items_count}{' '}
                                                            item
                                                            {order.items_count !==
                                                                1 && 's'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <p className="text-lg font-semibold">
                                                        {formatPrice(
                                                            order.total,
                                                            order.currency,
                                                        )}
                                                    </p>
                                                    <Link
                                                        href={`/orders/${order.id}`}
                                                    >
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            View
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-lg border border-dashed p-12 text-center">
                                        <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
                                        <h3 className="mt-4 text-lg font-semibold">
                                            No orders yet
                                        </h3>
                                        <p className="mt-2 text-sm text-muted-foreground">
                                            Start exploring the marketplace to
                                            find great products
                                        </p>
                                        <Link href={home().url}>
                                            <Button
                                                className="mt-4"
                                                variant="outline"
                                            >
                                                Browse Products
                                            </Button>
                                        </Link>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar - Quick Actions & CTAs */}
                    <div className="space-y-4">
                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                                <CardDescription>Common tasks</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Link href={home().url} className="block">
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                    >
                                        <ShoppingBag className="mr-2 h-4 w-4" />
                                        Browse Marketplace
                                    </Button>
                                </Link>
                                <Link href="/orders" className="block">
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                    >
                                        <Package className="mr-2 h-4 w-4" />
                                        View All Orders
                                    </Button>
                                </Link>
                                <Link href="/downloads" className="block">
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                    >
                                        <Download className="mr-2 h-4 w-4" />
                                        My Downloads
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>

                        {/* Become a Seller CTA - Only show if not a seller */}
                        {!isSeller && (
                            <Card className="border-primary/50 bg-primary/5">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <TrendingUp className="h-5 w-5 text-primary" />
                                        Start Selling
                                    </CardTitle>
                                    <CardDescription>
                                        Turn your code into income
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                                            <span>Earn 85% commission</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                                            <span>Reach global developers</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                                            <span>24/7 support</span>
                                        </div>
                                    </div>
                                    <Link href={becomeSeller().url}>
                                        <Button className="w-full">
                                            <Users className="mr-2 h-4 w-4" />
                                            Become a Seller
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        )}

                        {/* Marketplace Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Marketplace</CardTitle>
                                <CardDescription>
                                    Platform statistics
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Products
                                    </span>
                                    <span className="font-semibold">
                                        15,000+
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Creators
                                    </span>
                                    <span className="font-semibold">
                                        8,500+
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Avg Rating
                                    </span>
                                    <span className="font-semibold">4.8/5</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
