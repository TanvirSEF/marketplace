import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    Check,
    DollarSign,
    Edit,
    Package,
    Plus,
    Search,
    Star,
    Trash2,
    X,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Success Stories', href: '/admin/success-stories' },
];

interface Seller {
    id: number;
    display_name: string | null;
    user: {
        id: number;
        name: string;
        email: string;
    };
}

interface Approver {
    id: number;
    name: string;
    email: string;
}

interface SuccessStory {
    id: number;
    seller_id: number;
    seller_name: string;
    seller_company: string | null;
    title: string;
    story_content: string;
    earnings_amount: number | null;
    earnings_period: string | null;
    products_sold: number | null;
    featured_image: string | null;
    status: 'pending' | 'approved' | 'rejected' | 'featured';
    rejection_reason: string | null;
    is_featured: boolean;
    created_at: string;
    approved_at: string | null;
    seller: Seller | null;
    approver: Approver | null;
}

interface SuccessStoriesIndexProps {
    stories: {
        data: SuccessStory[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search?: string;
        status?: string;
        featured?: string;
    };
}

const statusConfig = {
    pending: { label: 'Pending', variant: 'secondary' as const },
    approved: { label: 'Approved', variant: 'default' as const },
    rejected: { label: 'Rejected', variant: 'destructive' as const },
    featured: { label: 'Featured', variant: 'default' as const },
};

// Helper function to strip HTML tags for preview
const stripHtml = (html: string): string => {
    return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
};

export default function SuccessStoriesIndex({ stories, filters }: SuccessStoriesIndexProps) {
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [featuredFilter, setFeaturedFilter] = useState(filters.featured || 'all');

    const handleSearch = () => {
        router.get(
            '/admin/success-stories',
            {
                search: searchQuery || undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                featured: featuredFilter !== 'all' ? featuredFilter : undefined,
            },
            { preserveState: true },
        );
    };

    const handleDelete = (storyId: number) => {
        if (confirm('Are you sure you want to delete this success story?')) {
            router.delete(`/api/admin/success-stories/${storyId}`, {
                onSuccess: () => {
                    router.reload();
                },
            });
        }
    };

    const handleApprove = (storyId: number) => {
        if (confirm('Are you sure you want to approve this success story?')) {
            router.patch(
                `/api/admin/success-stories/${storyId}/approve`,
                {},
                {
                    onSuccess: () => {
                        router.reload();
                    },
                },
            );
        }
    };

    const handleReject = (storyId: number) => {
        const reason = prompt('Please enter a rejection reason (min 10 characters):');
        if (reason && reason.length >= 10) {
            router.patch(
                `/api/admin/success-stories/${storyId}/reject`,
                { reason },
                {
                    onSuccess: () => {
                        router.reload();
                    },
                },
            );
        } else if (reason) {
            alert('Rejection reason must be at least 10 characters.');
        }
    };

    const handleToggleFeatured = (storyId: number) => {
        router.patch(
            `/api/admin/success-stories/${storyId}/featured`,
            {},
            {
                onSuccess: () => {
                    router.reload();
                },
            },
        );
    };

    const formatCurrency = (amount: number | null) => {
        if (amount === null) return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Success Stories Management" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Success Stories Management
                        </h1>
                        <p className="text-muted-foreground">
                            Manage seller success stories and testimonials.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/success-stories/create">
                            <Plus className="mr-2 h-4 w-4" />
                            New Story
                        </Link>
                    </Button>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <div className="relative flex-1">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search stories..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    className="pl-9"
                                />
                            </div>
                            <Select
                                value={statusFilter}
                                onValueChange={(value) => {
                                    setStatusFilter(value);
                                    router.get(
                                        '/admin/success-stories',
                                        {
                                            search: searchQuery || undefined,
                                            status: value !== 'all' ? value : undefined,
                                            featured: featuredFilter !== 'all' ? featuredFilter : undefined,
                                        },
                                        { preserveState: true },
                                    );
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="approved">Approved</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                    <SelectItem value="featured">Featured</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={featuredFilter}
                                onValueChange={(value) => {
                                    setFeaturedFilter(value);
                                    router.get(
                                        '/admin/success-stories',
                                        {
                                            search: searchQuery || undefined,
                                            status: statusFilter !== 'all' ? statusFilter : undefined,
                                            featured: value !== 'all' ? value : undefined,
                                        },
                                        { preserveState: true },
                                    );
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Featured" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All</SelectItem>
                                    <SelectItem value="true">Featured Only</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button onClick={handleSearch}>Search</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Stories Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <Star className="h-5 w-5" />
                                Success Stories
                            </span>
                            <Badge variant="secondary">{stories.total} Total</Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {stories.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <Star className="mb-4 h-12 w-12 text-muted-foreground" />
                                <p className="text-lg font-medium text-muted-foreground">
                                    No success stories found
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {filters.search || filters.status || filters.featured
                                        ? 'Try adjusting your filters'
                                        : 'Create your first success story to get started'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Story</TableHead>
                                            <TableHead>Seller</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Earnings</TableHead>
                                            <TableHead className="text-right">Products Sold</TableHead>
                                            <TableHead>Created</TableHead>
                                            <TableHead className="w-40">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {stories.data.map((story) => (
                                            <TableRow key={story.id}>
                                                <TableCell>
                                                    <div className="flex items-start gap-2">
                                                        {story.is_featured && (
                                                            <Star className="mt-0.5 h-4 w-4 shrink-0 fill-yellow-400 text-yellow-400" />
                                                        )}
                                                        <div>
                                                            <p className="font-medium">{story.title}</p>
                                                            <p className="line-clamp-1 text-xs text-muted-foreground">
                                                                {stripHtml(story.story_content).substring(0, 60)}...
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">{story.seller_name}</p>
                                                        {story.seller_company && (
                                                            <p className="text-xs text-muted-foreground">
                                                                {story.seller_company}
                                                            </p>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={statusConfig[story.status]?.variant || 'secondary'}
                                                        className={
                                                            story.status === 'featured'
                                                                ? 'bg-yellow-500 hover:bg-yellow-600'
                                                                : ''
                                                        }
                                                    >
                                                        {statusConfig[story.status]?.label || story.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <DollarSign className="h-3 w-3 text-muted-foreground" />
                                                        <span>{formatCurrency(story.earnings_amount)}</span>
                                                    </div>
                                                    {story.earnings_period && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {story.earnings_period}
                                                        </p>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Package className="h-3 w-3 text-muted-foreground" />
                                                        <span>{story.products_sold?.toLocaleString() ?? '-'}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {new Date(story.created_at).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        {story.status === 'pending' && (
                                                            <>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handleApprove(story.id)}
                                                                    title="Approve"
                                                                    className="text-green-600 hover:text-green-700"
                                                                >
                                                                    <Check className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handleReject(story.id)}
                                                                    title="Reject"
                                                                    className="text-destructive hover:text-destructive"
                                                                >
                                                                    <X className="h-4 w-4" />
                                                                </Button>
                                                            </>
                                                        )}
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <Link href={`/admin/success-stories/${story.id}/edit`}>
                                                                <Edit className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleToggleFeatured(story.id)}
                                                            title={story.is_featured ? 'Remove from featured' : 'Mark as featured'}
                                                        >
                                                            <Star
                                                                className={`h-4 w-4 ${story.is_featured ? 'fill-yellow-400 text-yellow-400' : ''}`}
                                                            />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDelete(story.id)}
                                                            className="text-destructive hover:text-destructive"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {/* Pagination */}
                        {stories.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-6 py-4">
                                <div className="text-sm text-muted-foreground">
                                    Page {stories.current_page} of {stories.last_page} ({stories.total} total)
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={stories.current_page === 1}
                                        onClick={() =>
                                            router.get(
                                                '/admin/success-stories',
                                                { ...filters, page: stories.current_page - 1 },
                                                { preserveState: true },
                                            )
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={stories.current_page === stories.last_page}
                                        onClick={() =>
                                            router.get(
                                                '/admin/success-stories',
                                                { ...filters, page: stories.current_page + 1 },
                                                { preserveState: true },
                                            )
                                        }
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
