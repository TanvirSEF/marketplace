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
    Edit,
    Eye,
    FileText,
    Plus,
    Search,
    Star,
    Tag,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Blog', href: '/admin/blog' },
];

interface BlogPost {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    status: 'draft' | 'published' | 'archived';
    is_featured: boolean;
    published_at: string | null;
    view_count: number;
    category: {
        id: number;
        name: string;
        color: string;
    };
    author: {
        id: number;
        name: string;
        email: string;
    };
    created_at: string;
}

interface BlogCategory {
    id: number;
    name: string;
    slug: string;
}

interface BlogIndexProps {
    posts: {
        data: BlogPost[];
        current_page: number;
        last_page: number;
        total: number;
    };
    categories: BlogCategory[];
    filters: {
        search?: string;
        status?: string;
        category?: string;
    };
}

const statusConfig = {
    draft: { label: 'Draft', variant: 'secondary' as const },
    published: { label: 'Published', variant: 'default' as const },
    archived: { label: 'Archived', variant: 'outline' as const },
};

export default function BlogIndex({ posts, categories, filters }: BlogIndexProps) {
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [categoryFilter, setCategoryFilter] = useState(filters.category || 'all');

    const handleSearch = () => {
        router.get(
            '/admin/blog',
            {
                search: searchQuery || undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                category: categoryFilter !== 'all' ? categoryFilter : undefined,
            },
            { preserveState: true },
        );
    };

    const handleDelete = (postId: number) => {
        if (confirm('Are you sure you want to delete this post?')) {
            router.delete(`/api/admin/blog/${postId}`, {
                onSuccess: () => {
                    router.reload();
                },
            });
        }
    };

    const handleToggleFeatured = (postId: number) => {
        router.patch(
            `/api/admin/blog/${postId}/featured`,
            {},
            {
                onSuccess: () => {
                    router.reload();
                },
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Blog Management" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Blog Management
                        </h1>
                        <p className="text-muted-foreground">
                            Manage blog posts, categories, and content.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/admin/blog/categories">
                                <Tag className="mr-2 h-4 w-4" />
                                Categories
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/admin/blog/create">
                                <Plus className="mr-2 h-4 w-4" />
                                New Post
                            </Link>
                        </Button>
                    </div>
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
                                    placeholder="Search posts..."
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
                                        '/admin/blog',
                                        {
                                            search: searchQuery || undefined,
                                            status: value !== 'all' ? value : undefined,
                                            category: categoryFilter !== 'all' ? categoryFilter : undefined,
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
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="published">Published</SelectItem>
                                    <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={categoryFilter}
                                onValueChange={(value) => {
                                    setCategoryFilter(value);
                                    router.get(
                                        '/admin/blog',
                                        {
                                            search: searchQuery || undefined,
                                            status: statusFilter !== 'all' ? statusFilter : undefined,
                                            category: value !== 'all' ? value : undefined,
                                        },
                                        { preserveState: true },
                                    );
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-44">
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    {categories.map((category) => (
                                        <SelectItem key={category.id} value={String(category.id)}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button onClick={handleSearch}>Search</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Posts Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Blog Posts
                            </span>
                            <Badge variant="secondary">{posts.total} Total</Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {posts.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
                                <p className="text-lg font-medium text-muted-foreground">
                                    No posts found
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {filters.search || filters.status || filters.category
                                        ? 'Try adjusting your filters'
                                        : 'Create your first blog post to get started'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Post</TableHead>
                                            <TableHead>Category</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Author</TableHead>
                                            <TableHead className="text-right">Views</TableHead>
                                            <TableHead>Published</TableHead>
                                            <TableHead className="w-32">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {posts.data.map((post) => (
                                            <TableRow key={post.id}>
                                                <TableCell>
                                                    <div className="flex items-start gap-2">
                                                        {post.is_featured && (
                                                            <Star className="mt-0.5 h-4 w-4 fill-yellow-400 text-yellow-400" />
                                                        )}
                                                        <div>
                                                            <p className="font-medium">{post.title}</p>
                                                            <p className="text-xs text-muted-foreground">
                                                                ID: {post.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        style={{
                                                            backgroundColor: post.category?.color || '#6366f1',
                                                            color: '#fff',
                                                        }}
                                                    >
                                                        {post.category?.name || 'Uncategorized'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={statusConfig[post.status].variant}>
                                                        {statusConfig[post.status].label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">{post.author?.name}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {post.author?.email}
                                                        </p>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {post.view_count.toLocaleString()}
                                                </TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {post.published_at
                                                        ? new Date(post.published_at).toLocaleDateString()
                                                        : '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <Link href={`/blog/${post.slug}`} target="_blank">
                                                                <Eye className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <Link href={`/admin/blog/${post.id}/edit`}>
                                                                <Edit className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleToggleFeatured(post.id)}
                                                            title={post.is_featured ? 'Remove from featured' : 'Mark as featured'}
                                                        >
                                                            <Star
                                                                className={`h-4 w-4 ${post.is_featured ? 'fill-yellow-400 text-yellow-400' : ''}`}
                                                            />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDelete(post.id)}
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
                        {posts.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-6 py-4">
                                <div className="text-sm text-muted-foreground">
                                    Page {posts.current_page} of {posts.last_page} ({posts.total} total)
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={posts.current_page === 1}
                                        onClick={() =>
                                            router.get(
                                                '/admin/blog',
                                                { ...filters, page: posts.current_page - 1 },
                                                { preserveState: true },
                                            )
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={posts.current_page === posts.last_page}
                                        onClick={() =>
                                            router.get(
                                                '/admin/blog',
                                                { ...filters, page: posts.current_page + 1 },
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
