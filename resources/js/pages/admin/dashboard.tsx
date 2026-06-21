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
import {
    AlertCircle,
    DollarSign,
    Package,
    ShoppingCart,
    Users,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Admin',
        href: '/admin/dashboard',
    },
    {
        title: 'Dashboard',
        href: '/admin/dashboard',
    },
];

interface AdminDashboardProps {
    metrics: {
        total_users: number;
        total_products: number;
        total_orders: number;
        total_revenue: number;
        pending_sellers: number;
        pending_products: number;
        recent_sales: number;
    };
    salesMetrics: {
        total_sales: number;
        total_orders: number;
        average_order_value: number;
        sales_by_day: Array<{
            date: string;
            orders: number;
            revenue: number;
        }>;
    };
    topProducts: Array<{
        id: number;
        title: string;
        seller_name: string;
        total_sales: number;
        total_revenue: number;
    }>;
    topSellers: Array<{
        id: number;
        name: string;
        total_sales: number;
        total_revenue: number;
        product_count: number;
    }>;
}

export default function AdminDashboard({
    metrics,
    topProducts,
    topSellers,
}: AdminDashboardProps) {
    const formatPrice = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Admin Dashboard" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Admin Dashboard
                        </h1>
                        <p className="text-muted-foreground">
                            Overview of your marketplace performance and pending
                            actions.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {metrics.pending_sellers > 0 && (
                            <Link href="/admin/sellers/pending">
                                <Button variant="outline" className="gap-2">
                                    <AlertCircle className="h-4 w-4 text-yellow-500" />
                                    {metrics.pending_sellers} Pending Sellers
                                </Button>
                            </Link>
                        )}
                        {metrics.pending_products > 0 && (
                            <Link href="/admin/products/pending">
                                <Button variant="outline" className="gap-2">
                                    <AlertCircle className="h-4 w-4 text-yellow-500" />
                                    {metrics.pending_products} Pending Products
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Users
                            </CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {metrics.total_users.toLocaleString()}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Registered accounts
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Products
                            </CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {metrics.total_products.toLocaleString()}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Listed products
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Orders
                            </CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {metrics.total_orders.toLocaleString()}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Completed orders
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Revenue
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatPrice(metrics.total_revenue)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Lifetime revenue
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Activity & Top Performers */}
                <div className="grid gap-4 md:grid-cols-2">
                    {/* Top Products */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Top Products</CardTitle>
                            <CardDescription>
                                Best selling products by revenue
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead className="text-right">
                                            Sales
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Revenue
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {topProducts.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={3}
                                                className="text-center text-muted-foreground"
                                            >
                                                No sales data available
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        topProducts.map((product) => (
                                            <TableRow key={product.id}>
                                                <TableCell>
                                                    <div className="font-medium">
                                                        {product.title}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        by {product.seller_name}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {product.total_sales}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {formatPrice(
                                                        product.total_revenue,
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    {/* Top Sellers */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Top Sellers</CardTitle>
                            <CardDescription>
                                Best performing sellers by revenue
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Seller</TableHead>
                                        <TableHead className="text-right">
                                            Products
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Revenue
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {topSellers.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={3}
                                                className="text-center text-muted-foreground"
                                            >
                                                No sales data available
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        topSellers.map((seller) => (
                                            <TableRow key={seller.id}>
                                                <TableCell>
                                                    <div className="font-medium">
                                                        {seller.name}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {seller.total_sales}{' '}
                                                        sales
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {seller.product_count}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {formatPrice(
                                                        seller.total_revenue,
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>
                            Common administrative tasks
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/admin/sellers/pending">
                                <Button variant="outline">
                                    Review Seller Applications
                                </Button>
                            </Link>
                            <Link href="/admin/products/pending">
                                <Button variant="outline">
                                    Review Product Submissions
                                </Button>
                            </Link>
                            <Link href="/admin/users">
                                <Button variant="outline">Manage Users</Button>
                            </Link>
                            <Link href="/admin/sellers">
                                <Button variant="outline">
                                    View All Sellers
                                </Button>
                            </Link>
                            <Link href="/admin/payouts">
                                <Button variant="outline">
                                    Manage Payouts
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
