import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    BarChart3,
    CalendarDays,
    Download,
    DollarSign,
    Minus,
    Package,
    ShoppingCart,
    TrendingUp,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Sales', href: '/admin/sales' },
];

interface SalesMetrics {
    total_sales: number;
    total_orders: number;
    average_order_value: number;
    sales_by_day: Array<{ date: string; orders: number; revenue: number }>;
}

interface RevenueMetrics {
    total_revenue: number;
    platform_fees: number;
    seller_payouts: number;
    revenue_by_day: Array<{
        date: string;
        revenue: number;
        subtotal: number;
        tax: number;
    }>;
}

interface TopProduct {
    id: number;
    title: string;
    seller_name: string;
    total_sales: number;
    total_revenue: number;
}

interface TopSeller {
    id: number;
    name: string;
    total_sales: number;
    total_revenue: number;
    product_count: number;
}

interface CategorySale {
    category: string;
    total_sales: number;
    total_revenue: number;
    total_orders: number;
}

interface AdminSalesProps {
    salesMetrics: SalesMetrics;
    revenueMetrics: RevenueMetrics;
    topProducts: TopProduct[];
    topSellers: TopSeller[];
    salesByCategory: CategorySale[];
    categories: Array<{ id: number; name: string }>;
    filters: { start_date: string; end_date: string };
}

const COLORS = [
    'hsl(221, 83%, 53%)',
    'hsl(142, 71%, 45%)',
    'hsl(38, 92%, 50%)',
    'hsl(0, 84%, 60%)',
    'hsl(262, 83%, 58%)',
    'hsl(186, 67%, 44%)',
    'hsl(326, 100%, 74%)',
    'hsl(24, 95%, 53%)',
];

type DatePreset = '7d' | '30d' | '90d' | 'this_month' | 'last_month' | 'this_year' | 'custom';

function getDateRange(preset: DatePreset): { start: string; end: string } {
    const now = new Date();
    const fmt = (d: Date) => d.toISOString().split('T')[0];
    const end = fmt(now);

    switch (preset) {
        case '7d':
            return { start: fmt(new Date(now.getTime() - 7 * 86400000)), end };
        case '30d':
            return { start: fmt(new Date(now.getTime() - 30 * 86400000)), end };
        case '90d':
            return { start: fmt(new Date(now.getTime() - 90 * 86400000)), end };
        case 'this_month':
            return { start: fmt(new Date(now.getFullYear(), now.getMonth(), 1)), end };
        case 'last_month': {
            const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const lmEnd = new Date(now.getFullYear(), now.getMonth(), 0);
            return { start: fmt(lm), end: fmt(lmEnd) };
        }
        case 'this_year':
            return { start: fmt(new Date(now.getFullYear(), 0, 1)), end };
        default:
            return { start: fmt(new Date(now.getTime() - 30 * 86400000)), end };
    }
}

export default function AdminSalesPage({
    salesMetrics,
    revenueMetrics,
    topProducts,
    topSellers,
    salesByCategory,
    categories,
    filters,
}: AdminSalesProps) {
    const [datePreset, setDatePreset] = useState<DatePreset>('30d');
    const [customStart, setCustomStart] = useState(filters.start_date);
    const [customEnd, setCustomEnd] = useState(filters.end_date);

    const formatPrice = (amount: number) =>
        new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);

    const applyFilters = useCallback(
        (preset: DatePreset, start?: string, end?: string) => {
            let range: { start: string; end: string };
            if (preset === 'custom' && start && end) {
                range = { start, end };
            } else {
                range = getDateRange(preset);
            }
            router.get('/admin/sales', { start_date: range.start, end_date: range.end }, { preserveState: true, preserveScroll: true });
        },
        [],
    );

    const handlePresetChange = (value: string) => {
        const preset = value as DatePreset;
        setDatePreset(preset);
        if (preset !== 'custom') {
            applyFilters(preset);
        }
    };

    const handleExportCSV = () => {
        const rows = salesMetrics.sales_by_day.map((d) => ({
            Date: d.date,
            Orders: d.orders,
            Revenue: d.revenue,
        }));
        const headers = Object.keys(rows[0] || { Date: '', Orders: '', Revenue: '' });
        const csv = [
            headers.join(','),
            ...rows.map((r) => headers.map((h) => (r as Record<string, string | number>)[h]).join(',')),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sales-report-${filters.start_date}-to-${filters.end_date}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const revenueChartData = useMemo(
        () =>
            revenueMetrics.revenue_by_day.map((d) => ({
                date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                Revenue: d.revenue,
                Subtotal: d.subtotal,
                Tax: d.tax,
            })),
        [revenueMetrics.revenue_by_day],
    );

    const ordersChartData = useMemo(
        () =>
            salesMetrics.sales_by_day.map((d) => ({
                date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                Orders: d.orders,
                Revenue: d.revenue,
            })),
        [salesMetrics.sales_by_day],
    );

    const categoryChartData = useMemo(
        () =>
            salesByCategory.map((c) => ({
                name: c.category,
                value: c.total_revenue,
                sales: c.total_sales,
            })),
        [salesByCategory],
    );

    const topProductsChartData = useMemo(
        () =>
            topProducts.slice(0, 10).map((p) => ({
                name: p.title.length > 20 ? p.title.substring(0, 20) + '...' : p.title,
                Revenue: p.total_revenue,
                Sales: p.total_sales,
            })),
        [topProducts],
    );

    const prevPeriodMetrics = useMemo(() => {
        const start = new Date(filters.start_date);
        const end = new Date(filters.end_date);
        const diff = end.getTime() - start.getTime();
        const prevEnd = new Date(start.getTime() - 1);
        const prevStart = new Date(prevEnd.getTime() - diff);
        const halfPoint = new Date(start.getTime() + diff / 2);
        const firstHalf = salesMetrics.sales_by_day.filter((d) => new Date(d.date) < halfPoint);
        const secondHalf = salesMetrics.sales_by_day.filter((d) => new Date(d.date) >= halfPoint);
        const firstRevenue = firstHalf.reduce((s, d) => s + d.revenue, 0);
        const secondRevenue = secondHalf.reduce((s, d) => s + d.revenue, 0);
        const firstOrders = firstHalf.reduce((s, d) => s + d.orders, 0);
        const secondOrders = secondHalf.reduce((s, d) => s + d.orders, 0);
        return {
            revenueChange: firstRevenue > 0 ? ((secondRevenue - firstRevenue) / firstRevenue) * 100 : 0,
            ordersChange: firstOrders > 0 ? ((secondOrders - firstOrders) / firstOrders) * 100 : 0,
        };
    }, [salesMetrics.sales_by_day, filters]);

    const TrendIndicator = ({ value }: { value: number }) => {
        if (Math.abs(value) < 0.5) {
            return (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Minus className="h-3 w-3" />
                    0%
                </span>
            );
        }
        const isPositive = value > 0;
        return (
            <span className={`inline-flex items-center gap-1 text-xs ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                {isPositive ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                {Math.abs(value).toFixed(1)}%
            </span>
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Sales Analytics" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Sales Analytics</h1>
                        <p className="text-muted-foreground">
                            Comprehensive sales data, revenue trends, and performance breakdowns.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Select value={datePreset} onValueChange={handlePresetChange}>
                            <SelectTrigger className="w-45">
                                <CalendarDays className="mr-2 h-4 w-4" />
                                <SelectValue placeholder="Select period" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7d">Last 7 days</SelectItem>
                                <SelectItem value="30d">Last 30 days</SelectItem>
                                <SelectItem value="90d">Last 90 days</SelectItem>
                                <SelectItem value="this_month">This month</SelectItem>
                                <SelectItem value="last_month">Last month</SelectItem>
                                <SelectItem value="this_year">This year</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline" className="gap-2" onClick={handleExportCSV}>
                            <Download className="h-4 w-4" />
                            Export CSV
                        </Button>
                    </div>
                </div>

                {/* Summary Metric Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatPrice(revenueMetrics.total_revenue)}</div>
                            <div className="flex items-center gap-2">
                                <p className="text-xs text-muted-foreground">vs prior half</p>
                                <TrendIndicator value={prevPeriodMetrics.revenueChange} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{salesMetrics.total_orders.toLocaleString()}</div>
                            <div className="flex items-center gap-2">
                                <p className="text-xs text-muted-foreground">vs prior half</p>
                                <TrendIndicator value={prevPeriodMetrics.ordersChange} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Items Sold</CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{salesMetrics.total_sales.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground">Total units</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg. Order Value</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatPrice(salesMetrics.average_order_value)}</div>
                            <p className="text-xs text-muted-foreground">Per transaction</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Revenue Breakdown Row */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Platform Fees</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold">{formatPrice(revenueMetrics.platform_fees)}</div>
                            <p className="text-xs text-muted-foreground">Commission earned</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Seller Payouts</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold">{formatPrice(revenueMetrics.seller_payouts)}</div>
                            <p className="text-xs text-muted-foreground">Paid to sellers</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Platform Margin</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold">
                                {revenueMetrics.total_revenue > 0
                                    ? ((revenueMetrics.platform_fees / revenueMetrics.total_revenue) * 100).toFixed(1)
                                    : 0}
                                %
                            </div>
                            <p className="text-xs text-muted-foreground">Fee-to-revenue ratio</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts Section */}
                <Tabs defaultValue="revenue" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="revenue">Revenue Trend</TabsTrigger>
                        <TabsTrigger value="orders">Orders Trend</TabsTrigger>
                        <TabsTrigger value="categories">By Category</TabsTrigger>
                    </TabsList>

                    <TabsContent value="revenue">
                        <Card>
                            <CardHeader>
                                <CardTitle>Revenue Over Time</CardTitle>
                                <CardDescription>Daily revenue, subtotal, and tax for the selected period</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="h-95">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={revenueChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                            <XAxis dataKey="date" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                                            <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `$${v}`} />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: 'hsl(var(--popover))',
                                                    border: '1px solid hsl(var(--border))',
                                                    borderRadius: '8px',
                                                    fontSize: '12px',
                                                }}
                                                formatter={(value) => formatPrice(Number(value ?? 0))}
                                            />
                                            <Area type="monotone" dataKey="Revenue" stroke="hsl(221, 83%, 53%)" fill="url(#colorRevenue)" strokeWidth={2} />
                                            <Area type="monotone" dataKey="Subtotal" stroke="hsl(142, 71%, 45%)" fill="none" strokeWidth={1} strokeDasharray="5 5" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="orders">
                        <Card>
                            <CardHeader>
                                <CardTitle>Orders Over Time</CardTitle>
                                <CardDescription>Daily order count and revenue</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="h-95">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={ordersChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                            <XAxis dataKey="date" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                                            <YAxis yAxisId="left" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                                            <YAxis yAxisId="right" orientation="right" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `$${v}`} />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: 'hsl(var(--popover))',
                                                    border: '1px solid hsl(var(--border))',
                                                    borderRadius: '8px',
                                                    fontSize: '12px',
                                                }}
                                                formatter={(value) => Number(value ?? 0).toString()}
                                            />
                                            <Bar yAxisId="left" dataKey="Orders" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="categories">
                        <div className="grid gap-4 md:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Sales by Category</CardTitle>
                                    <CardDescription>Revenue distribution across product categories</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-87.5">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={categoryChartData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={120}
                                                    dataKey="value"
                                                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                                                    labelLine={false}
                                                >
                                                    {categoryChartData.map((_, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: 'hsl(var(--popover))',
                                                        border: '1px solid hsl(var(--border))',
                                                        borderRadius: '8px',
                                                        fontSize: '12px',
                                                    }}
                                                    formatter={(value) => formatPrice(Number(value ?? 0))}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Category Breakdown</CardTitle>
                                    <CardDescription>Sales details per category</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Category</TableHead>
                                                <TableHead className="text-right">Units</TableHead>
                                                <TableHead className="text-right">Orders</TableHead>
                                                <TableHead className="text-right">Revenue</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {salesByCategory.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                                                        No sales data available
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                salesByCategory.map((cat) => (
                                                    <TableRow key={cat.category}>
                                                        <TableCell className="font-medium">{cat.category}</TableCell>
                                                        <TableCell className="text-right">{cat.total_sales}</TableCell>
                                                        <TableCell className="text-right">{cat.total_orders}</TableCell>
                                                        <TableCell className="text-right">{formatPrice(cat.total_revenue)}</TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>

                {/* Top Products and Sellers Tables */}
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart3 className="h-5 w-5" />
                                Top Products
                            </CardTitle>
                            <CardDescription>Best selling products by revenue</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead className="text-right">Units</TableHead>
                                        <TableHead className="text-right">Revenue</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {topProducts.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center text-muted-foreground">
                                                No sales data available
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        topProducts.slice(0, 10).map((product) => (
                                            <TableRow key={product.id}>
                                                <TableCell>
                                                    <div className="font-medium">{product.title}</div>
                                                    <div className="text-sm text-muted-foreground">by {product.seller_name}</div>
                                                </TableCell>
                                                <TableCell className="text-right">{product.total_sales}</TableCell>
                                                <TableCell className="text-right">{formatPrice(product.total_revenue)}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Top Sellers
                            </CardTitle>
                            <CardDescription>Best performing sellers by revenue</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Seller</TableHead>
                                        <TableHead className="text-right">Products</TableHead>
                                        <TableHead className="text-right">Units Sold</TableHead>
                                        <TableHead className="text-right">Revenue</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {topSellers.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center text-muted-foreground">
                                                No sales data available
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        topSellers.slice(0, 10).map((seller) => (
                                            <TableRow key={seller.id}>
                                                <TableCell>
                                                    <div className="font-medium">{seller.name}</div>
                                                    <div className="text-sm text-muted-foreground">{seller.total_sales} sales</div>
                                                </TableCell>
                                                <TableCell className="text-right">{seller.product_count}</TableCell>
                                                <TableCell className="text-right">{seller.total_sales}</TableCell>
                                                <TableCell className="text-right">{formatPrice(seller.total_revenue)}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
