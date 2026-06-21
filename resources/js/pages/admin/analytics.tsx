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
import { Head } from '@inertiajs/react';
import {
    BarChart3,
    Eye,
    Globe,
    Loader2,
    Monitor,
    RefreshCw,
    Smartphone,
    Users,
    Wifi,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    type PieLabelRenderProps,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Analytics', href: '/admin/analytics' },
];

const COLORS = [
    '#6366f1',
    '#8b5cf6',
    '#a78bfa',
    '#c4b5fd',
    '#ddd6fe',
    '#ede9fe',
    '#f5f3ff',
    '#e0e7ff',
];

interface VisitorMetrics {
    total_visitors: number;
    total_page_views: number;
    days: number;
    error?: string;
}

interface DailyDataPoint {
    date: string;
    visitors: number;
    page_views: number;
}

interface TopPage {
    url: string;
    page_title: string;
    page_views: number;
    visitors: number;
}

interface TrafficSource {
    source: string;
    visitors: number;
    page_views: number;
}

interface DeviceData {
    device: string;
    visitors: number;
}

interface CountryData {
    country: string;
    visitors: number;
}

interface AnalyticsData {
    configured: boolean;
    message?: string;
    metrics?: VisitorMetrics;
    visitors_and_pageviews?: DailyDataPoint[];
    top_pages?: TopPage[];
    traffic_sources?: TrafficSource[];
    devices?: DeviceData[];
    countries?: CountryData[];
}

export default function AnalyticsDashboard({
    is_configured,
}: {
    is_configured: boolean;
}) {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [days, setDays] = useState(30);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const token =
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content') || '';
            const response = await fetch(
                `/api/admin/analytics/summary?days=${days}`,
                {
                    headers: {
                        'X-CSRF-TOKEN': token,
                        Accept: 'application/json',
                    },
                },
            );
            const result = await response.json();
            setData(result);
        } catch {
            setData({
                configured: false,
                message: 'Failed to fetch analytics data.',
            });
        } finally {
            setLoading(false);
        }
    }, [days]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
    };

    const formatNumber = (n: number) => n.toLocaleString();

    if (!is_configured) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Analytics" />
                <div className="flex flex-col gap-6 p-6">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Google Analytics
                    </h1>
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-16">
                            <BarChart3 className="mb-4 h-16 w-16 text-muted-foreground/30" />
                            <h2 className="mb-2 text-xl font-semibold">
                                Google Analytics Not Configured
                            </h2>
                            <p className="max-w-md text-center text-muted-foreground">
                                Connect your Google Analytics 4 property to view
                                visitor reports, page analytics, and traffic
                                sources.
                            </p>
                            <div className="mt-6 max-w-lg space-y-2 rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground">
                                <p className="font-medium text-foreground">
                                    Setup Steps:
                                </p>
                                <ol className="list-inside list-decimal space-y-1">
                                    <li>
                                        Create a Google Cloud service account
                                    </li>
                                    <li>Enable Google Analytics Data API v1</li>
                                    <li>
                                        Download service account credentials
                                        JSON
                                    </li>
                                    <li>
                                        Place it at{' '}
                                        <code className="rounded bg-muted px-1">
                                            storage/app/analytics/service-account-credentials.json
                                        </code>
                                    </li>
                                    <li>
                                        Set{' '}
                                        <code className="rounded bg-muted px-1">
                                            ANALYTICS_PROPERTY_ID
                                        </code>{' '}
                                        in your{' '}
                                        <code className="rounded bg-muted px-1">
                                            .env
                                        </code>
                                    </li>
                                </ol>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analytics" />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Google Analytics
                        </h1>
                        <p className="text-muted-foreground">
                            GA4 visitor reports and traffic insights
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex rounded-lg border">
                            {[7, 30, 90].map((d) => (
                                <Button
                                    key={d}
                                    variant={days === d ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setDays(d)}
                                    className="rounded-none first:rounded-l-lg last:rounded-r-lg"
                                >
                                    {d}d
                                </Button>
                            ))}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={fetchData}
                            disabled={loading}
                        >
                            <RefreshCw
                                className={`mr-1 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                            />
                            Refresh
                        </Button>
                    </div>
                </div>

                {loading && !data ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : data && data.configured ? (
                    <>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        Total Visitors
                                    </CardTitle>
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {formatNumber(
                                            data.metrics?.total_visitors ?? 0,
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Last {days} days
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        Total Page Views
                                    </CardTitle>
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {formatNumber(
                                            data.metrics?.total_page_views ?? 0,
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Last {days} days
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        Avg. Pages/Session
                                    </CardTitle>
                                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {data.metrics?.total_visitors
                                            ? (
                                                  data.metrics
                                                      .total_page_views /
                                                  data.metrics.total_visitors
                                              ).toFixed(1)
                                            : '0'}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Pages per visitor
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        Top Source
                                    </CardTitle>
                                    <Wifi className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="truncate text-2xl font-bold">
                                        {data.traffic_sources?.[0]?.source ??
                                            'N/A'}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {data.traffic_sources?.[0]
                                            ? `${formatNumber(data.traffic_sources[0].visitors)} visitors`
                                            : 'No data'}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="grid gap-4 lg:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Visitors & Page Views</CardTitle>
                                    <CardDescription>
                                        Daily trend over the selected period
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer
                                        width="100%"
                                        height={300}
                                    >
                                        <AreaChart
                                            data={
                                                data.visitors_and_pageviews ??
                                                []
                                            }
                                        >
                                            <defs>
                                                <linearGradient
                                                    id="colorVisitors"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="5%"
                                                        stopColor="#6366f1"
                                                        stopOpacity={0.3}
                                                    />
                                                    <stop
                                                        offset="95%"
                                                        stopColor="#6366f1"
                                                        stopOpacity={0}
                                                    />
                                                </linearGradient>
                                                <linearGradient
                                                    id="colorPageViews"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="5%"
                                                        stopColor="#a78bfa"
                                                        stopOpacity={0.3}
                                                    />
                                                    <stop
                                                        offset="95%"
                                                        stopColor="#a78bfa"
                                                        stopOpacity={0}
                                                    />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                className="opacity-30"
                                            />
                                            <XAxis
                                                dataKey="date"
                                                tickFormatter={formatDate}
                                                tick={{ fontSize: 12 }}
                                            />
                                            <YAxis tick={{ fontSize: 12 }} />
                                            <Tooltip
                                                labelFormatter={(v) =>
                                                    formatDate(v as string)
                                                }
                                                contentStyle={{
                                                    borderRadius: '8px',
                                                    fontSize: '13px',
                                                }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="visitors"
                                                stroke="#6366f1"
                                                fill="url(#colorVisitors)"
                                                strokeWidth={2}
                                                name="Visitors"
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="page_views"
                                                stroke="#a78bfa"
                                                fill="url(#colorPageViews)"
                                                strokeWidth={2}
                                                name="Page Views"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Traffic Sources</CardTitle>
                                    <CardDescription>
                                        Top referrers by visitors
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer
                                        width="100%"
                                        height={300}
                                    >
                                        <BarChart
                                            data={(
                                                data.traffic_sources ?? []
                                            ).slice(0, 7)}
                                            layout="vertical"
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                className="opacity-30"
                                            />
                                            <XAxis
                                                type="number"
                                                tick={{ fontSize: 12 }}
                                            />
                                            <YAxis
                                                dataKey="source"
                                                type="category"
                                                width={100}
                                                tick={{ fontSize: 12 }}
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    borderRadius: '8px',
                                                    fontSize: '13px',
                                                }}
                                            />
                                            <Bar
                                                dataKey="visitors"
                                                fill="#6366f1"
                                                radius={[0, 4, 4, 0]}
                                                name="Visitors"
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="grid gap-4 lg:grid-cols-3">
                            <Card className="lg:col-span-2">
                                <CardHeader>
                                    <CardTitle>Most Visited Pages</CardTitle>
                                    <CardDescription>
                                        Top pages by view count
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Page</TableHead>
                                                <TableHead className="text-right">
                                                    Views
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    Visitors
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {(data.top_pages ?? []).length ===
                                            0 ? (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={3}
                                                        className="py-8 text-center text-muted-foreground"
                                                    >
                                                        No page data available
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                (data.top_pages ?? []).map(
                                                    (page, i) => (
                                                        <TableRow key={i}>
                                                            <TableCell>
                                                                <div className="max-w-xs truncate font-medium">
                                                                    {
                                                                        page.page_title
                                                                    }
                                                                </div>
                                                                <div className="max-w-xs truncate text-xs text-muted-foreground">
                                                                    {page.url}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="text-right font-medium">
                                                                {formatNumber(
                                                                    page.page_views,
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                {formatNumber(
                                                                    page.visitors,
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    ),
                                                )
                                            )}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Devices</CardTitle>
                                    <CardDescription>
                                        Visitor breakdown by device
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {(data.devices ?? []).length === 0 ? (
                                        <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                                            No device data
                                        </div>
                                    ) : (
                                        <ResponsiveContainer
                                            width="100%"
                                            height={220}
                                        >
                                            <PieChart>
                                                <Pie
                                                    data={data.devices}
                                                    dataKey="visitors"
                                                    nameKey="device"
                                                    cx="50%"
                                                    cy="50%"
                                                    outerRadius={80}
                                                    label={(
                                                        props: PieLabelRenderProps,
                                                    ) => {
                                                        const p =
                                                            (props.percent ??
                                                                0) as number;
                                                        return `${props.name} ${(p * 100).toFixed(0)}%`;
                                                    }}
                                                >
                                                    {data.devices!.map(
                                                        (_, index) => (
                                                            <Cell
                                                                key={`cell-${index}`}
                                                                fill={
                                                                    COLORS[
                                                                        index %
                                                                            COLORS.length
                                                                    ]
                                                                }
                                                            />
                                                        ),
                                                    )}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{
                                                        borderRadius: '8px',
                                                        fontSize: '13px',
                                                    }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    )}
                                    <div className="mt-4 space-y-2">
                                        {(data.devices ?? []).map((d, i) => {
                                            const iconMap: Record<
                                                string,
                                                React.ReactNode
                                            > = {
                                                desktop: (
                                                    <Monitor className="h-4 w-4" />
                                                ),
                                                mobile: (
                                                    <Smartphone className="h-4 w-4" />
                                                ),
                                                tablet: (
                                                    <Smartphone className="h-4 w-4" />
                                                ),
                                            };
                                            return (
                                                <div
                                                    key={i}
                                                    className="flex items-center justify-between text-sm"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className="h-3 w-3 rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    COLORS[
                                                                        i %
                                                                            COLORS.length
                                                                    ],
                                                            }}
                                                        />
                                                        {iconMap[
                                                            d.device?.toLowerCase()
                                                        ] ?? (
                                                            <Monitor className="h-4 w-4" />
                                                        )}
                                                        <span>{d.device}</span>
                                                    </div>
                                                    <span className="font-medium">
                                                        {formatNumber(
                                                            d.visitors,
                                                        )}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Globe className="h-5 w-5" />
                                    Top Countries
                                </CardTitle>
                                <CardDescription>
                                    Visitor distribution by country
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                                    {(data.countries ?? []).map((c, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center justify-between rounded-lg border p-3"
                                        >
                                            <span className="text-sm font-medium">
                                                {c.country}
                                            </span>
                                            <span className="text-sm text-muted-foreground">
                                                {formatNumber(c.visitors)}
                                            </span>
                                        </div>
                                    ))}
                                    {(data.countries ?? []).length === 0 && (
                                        <div className="col-span-full py-8 text-center text-sm text-muted-foreground">
                                            No country data available
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </>
                ) : (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                {data?.message ??
                                    'Unable to load analytics data.'}
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
