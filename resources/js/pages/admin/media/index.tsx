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
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpDown,
    CheckCircle,
    Copy,
    Download,
    Edit,
    Eye,
    File,
    FileImage,
    FileText,
    FileVideo,
    FolderTree,
    HardDrive,
    Headphones,
    Image,
    MoreHorizontal,
    Music,
    Plus,
    Search,
    Star,
    Trash2,
    Upload,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Media', href: '/admin/media' },
];

interface MediaItem {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    file_path: string;
    file_name: string;
    file_type: 'image' | 'document' | 'video' | 'audio' | 'other';
    mime_type: string;
    file_size: number;
    width: number | null;
    height: number | null;
    alt_text: string | null;
    is_public: boolean;
    is_featured: boolean;
    url: string;
    human_file_size: string;
    dimensions: string | null;
    extension: string;
    category: {
        id: number;
        name: string;
        color: string;
    } | null;
    uploader: {
        id: number;
        name: string;
    };
    created_at: string;
}

interface MediaCategory {
    id: number;
    name: string;
    slug: string;
}

interface MediaStats {
    total: number;
    images: number;
    documents: number;
    videos: number;
    audio: number;
    total_size: number;
}

interface MediaIndexProps {
    media: {
        data: MediaItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
    categories: MediaCategory[];
    stats: MediaStats;
    filters: {
        search?: string;
        type?: string;
        category?: string;
        visibility?: string;
    };
}

const fileTypeConfig = {
    image: { label: 'Images', icon: Image, color: 'text-blue-500' },
    document: { label: 'Documents', icon: FileText, color: 'text-orange-500' },
    video: { label: 'Videos', icon: FileVideo, color: 'text-purple-500' },
    audio: { label: 'Audio', icon: Music, color: 'text-green-500' },
    other: { label: 'Other', icon: File, color: 'text-gray-500' },
};

const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function MediaIndex({ media, categories, stats, filters }: MediaIndexProps) {
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [typeFilter, setTypeFilter] = useState(filters.type || 'all');
    const [categoryFilter, setCategoryFilter] = useState(filters.category || 'all');
    const [visibilityFilter, setVisibilityFilter] = useState(filters.visibility || 'all');
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [copiedId, setCopiedId] = useState<number | null>(null);

    const handleSearch = () => {
        router.get(
            '/admin/media',
            {
                search: searchQuery || undefined,
                type: typeFilter !== 'all' ? typeFilter : undefined,
                category: categoryFilter !== 'all' ? categoryFilter : undefined,
                visibility: visibilityFilter !== 'all' ? visibilityFilter : undefined,
            },
            { preserveState: true },
        );
    };

    const handleSelectAll = () => {
        if (selectedItems.length === media.data.length) {
            setSelectedItems([]);
        } else {
            setSelectedItems(media.data.map((item) => item.id));
        }
    };

    const handleSelectItem = (id: number) => {
        setSelectedItems((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
        );
    };

    const handleDelete = (mediaId: number) => {
        if (confirm('Are you sure you want to delete this media file? This action cannot be undone.')) {
            router.delete(`/api/admin/media/${mediaId}`, {
                onSuccess: () => {
                    router.reload();
                },
            });
        }
    };

    const handleBulkDelete = () => {
        if (selectedItems.length === 0) return;
        if (confirm(`Are you sure you want to delete ${selectedItems.length} selected files? This action cannot be undone.`)) {
            router.delete('/api/admin/media/bulk', {
                data: { ids: selectedItems },
                onSuccess: () => {
                    setSelectedItems([]);
                    router.reload();
                },
            });
        }
    };

    const handleToggleFeatured = (mediaId: number) => {
        router.patch(
            `/api/admin/media/${mediaId}/featured`,
            {},
            {
                onSuccess: () => {
                    router.reload();
                },
            },
        );
    };

    const handleToggleVisibility = (mediaId: number) => {
        router.patch(
            `/api/admin/media/${mediaId}/visibility`,
            {},
            {
                onSuccess: () => {
                    router.reload();
                },
            },
        );
    };

    const handleCopyUrl = async (item: MediaItem) => {
        try {
            await navigator.clipboard.writeText(item.url);
            setCopiedId(item.id);
            setTimeout(() => setCopiedId(null), 2000);
        } catch (err) {
            console.error('Failed to copy URL:', err);
        }
    };

    const getFileTypeIcon = (type: string) => {
        const config = fileTypeConfig[type as keyof typeof fileTypeConfig] || fileTypeConfig.other;
        const Icon = config.icon;
        return <Icon className={`h-5 w-5 ${config.color}`} />;
    };

    const isImage = (item: MediaItem) => item.file_type === 'image';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Media Management" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Media Management
                        </h1>
                        <p className="text-muted-foreground">
                            Upload, organize, and manage media files.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/admin/media/categories">
                                <FolderTree className="mr-2 h-4 w-4" />
                                Categories
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/admin/media/create">
                                <Upload className="mr-2 h-4 w-4" />
                                Upload Media
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Statistics */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
                            <HardDrive className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Images</CardTitle>
                            <Image className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.images}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Documents</CardTitle>
                            <FileText className="h-4 w-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.documents}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Videos</CardTitle>
                            <FileVideo className="h-4 w-4 text-purple-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.videos}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Audio</CardTitle>
                            <Headphones className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.audio}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Size</CardTitle>
                            <HardDrive className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatBytes(stats.total_size)}</div>
                        </CardContent>
                    </Card>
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
                                    placeholder="Search media..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    className="pl-9"
                                />
                            </div>
                            <Select
                                value={typeFilter}
                                onValueChange={(value) => {
                                    setTypeFilter(value);
                                    router.get(
                                        '/admin/media',
                                        {
                                            search: searchQuery || undefined,
                                            type: value !== 'all' ? value : undefined,
                                            category: categoryFilter !== 'all' ? categoryFilter : undefined,
                                            visibility: visibilityFilter !== 'all' ? visibilityFilter : undefined,
                                        },
                                        { preserveState: true },
                                    );
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="image">Images</SelectItem>
                                    <SelectItem value="document">Documents</SelectItem>
                                    <SelectItem value="video">Videos</SelectItem>
                                    <SelectItem value="audio">Audio</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={categoryFilter}
                                onValueChange={(value) => {
                                    setCategoryFilter(value);
                                    router.get(
                                        '/admin/media',
                                        {
                                            search: searchQuery || undefined,
                                            type: typeFilter !== 'all' ? typeFilter : undefined,
                                            category: value !== 'all' ? value : undefined,
                                            visibility: visibilityFilter !== 'all' ? visibilityFilter : undefined,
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
                            <Select
                                value={visibilityFilter}
                                onValueChange={(value) => {
                                    setVisibilityFilter(value);
                                    router.get(
                                        '/admin/media',
                                        {
                                            search: searchQuery || undefined,
                                            type: typeFilter !== 'all' ? typeFilter : undefined,
                                            category: categoryFilter !== 'all' ? categoryFilter : undefined,
                                            visibility: value !== 'all' ? value : undefined,
                                        },
                                        { preserveState: true },
                                    );
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-36">
                                    <SelectValue placeholder="Visibility" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All</SelectItem>
                                    <SelectItem value="public">Public</SelectItem>
                                    <SelectItem value="private">Private</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button onClick={handleSearch}>Search</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Bulk Actions */}
                {selectedItems.length > 0 && (
                    <div className="flex items-center gap-4 rounded-lg bg-muted p-4">
                        <span className="text-sm font-medium">
                            {selectedItems.length} selected
                        </span>
                        <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Selected
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setSelectedItems([])}>
                            Clear Selection
                        </Button>
                    </div>
                )}

                {/* Media Grid */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <FileImage className="h-5 w-5" />
                                Media Files
                            </CardTitle>
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary">{media.total} Total</Badge>
                                <div className="flex items-center border rounded-md">
                                    <Button
                                        variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                                        size="sm"
                                        onClick={() => setViewMode('grid')}
                                        className="rounded-r-none"
                                    >
                                        Grid
                                    </Button>
                                    <Button
                                        variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                                        size="sm"
                                        onClick={() => setViewMode('list')}
                                        className="rounded-l-none"
                                    >
                                        List
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {media.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <FileImage className="mb-4 h-12 w-12 text-muted-foreground" />
                                <p className="text-lg font-medium text-muted-foreground">
                                    No media found
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {filters.search || filters.type || filters.category
                                        ? 'Try adjusting your filters'
                                        : 'Upload your first media file to get started'}
                                </p>
                            </div>
                        ) : viewMode === 'grid' ? (
                            <>
                                {/* Select All Checkbox */}
                                <div className="flex items-center gap-2 mb-4 pb-4 border-b">
                                    <Checkbox
                                        id="select-all"
                                        checked={selectedItems.length === media.data.length && media.data.length > 0}
                                        onCheckedChange={handleSelectAll}
                                    />
                                    <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                                        Select All
                                    </label>
                                </div>

                                {/* Grid View */}
                                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                                    {media.data.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`group relative overflow-hidden rounded-lg border bg-card transition-all hover:shadow-md ${
                                                selectedItems.includes(item.id) ? 'ring-2 ring-primary' : ''
                                            }`}
                                        >
                                            {/* Selection Checkbox */}
                                            <div className="absolute left-2 top-2 z-10">
                                                <Checkbox
                                                    checked={selectedItems.includes(item.id)}
                                                    onCheckedChange={() => handleSelectItem(item.id)}
                                                    className="bg-white/80"
                                                />
                                            </div>

                                            {/* Featured Badge */}
                                            {item.is_featured && (
                                                <div className="absolute right-2 top-2 z-10">
                                                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                                </div>
                                            )}

                                            {/* Preview */}
                                            <div className="aspect-square overflow-hidden bg-muted">
                                                {isImage(item) ? (
                                                    <img
                                                        src={item.url}
                                                        alt={item.alt_text || item.title}
                                                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center">
                                                        {getFileTypeIcon(item.file_type)}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Info */}
                                            <div className="p-2">
                                                <p className="truncate text-sm font-medium" title={item.title}>
                                                    {item.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {item.human_file_size}
                                                </p>
                                            </div>

                                            {/* Actions Overlay */}
                                            <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                                                        <Eye className="h-4 w-4" />
                                                    </a>
                                                </Button>
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={() => handleCopyUrl(item)}
                                                    title="Copy URL"
                                                >
                                                    {copiedId === item.id ? (
                                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                                    ) : (
                                                        <Copy className="h-4 w-4" />
                                                    )}
                                                </Button>
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link href={`/admin/media/${item.id}/edit`}>
                                                        <Edit className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={() => handleDelete(item.id)}
                                                    className="text-destructive hover:text-destructive"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <>
                                {/* List View */}
                                <div className="space-y-2">
                                    {/* Header */}
                                    <div className="flex items-center gap-4 border-b pb-2 text-sm font-medium text-muted-foreground">
                                        <Checkbox
                                            checked={selectedItems.length === media.data.length && media.data.length > 0}
                                            onCheckedChange={handleSelectAll}
                                        />
                                        <div className="flex-1">File</div>
                                        <div className="w-24 hidden md:block">Type</div>
                                        <div className="w-24 hidden sm:block">Size</div>
                                        <div className="w-32 hidden lg:block">Category</div>
                                        <div className="w-24 hidden lg:block">Visibility</div>
                                        <div className="w-20">Actions</div>
                                    </div>

                                    {/* Rows */}
                                    {media.data.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`flex items-center gap-4 rounded-lg border p-2 transition-colors hover:bg-muted/50 ${
                                                selectedItems.includes(item.id) ? 'bg-primary/5 ring-1 ring-primary' : ''
                                            }`}
                                        >
                                            <Checkbox
                                                checked={selectedItems.includes(item.id)}
                                                onCheckedChange={() => handleSelectItem(item.id)}
                                            />

                                            {/* File Preview & Name */}
                                            <div className="flex flex-1 items-center gap-3 overflow-hidden">
                                                <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded bg-muted">
                                                    {isImage(item) ? (
                                                        <img
                                                            src={item.url}
                                                            alt={item.alt_text || item.title}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center">
                                                            {getFileTypeIcon(item.file_type)}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate font-medium">{item.title}</p>
                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {item.file_name}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Type */}
                                            <div className="w-24 hidden md:block">
                                                <Badge variant="outline" className="capitalize">
                                                    {item.file_type}
                                                </Badge>
                                            </div>

                                            {/* Size */}
                                            <div className="w-24 hidden sm:block text-sm text-muted-foreground">
                                                {item.human_file_size}
                                            </div>

                                            {/* Category */}
                                            <div className="w-32 hidden lg:block">
                                                {item.category && (
                                                    <Badge
                                                        style={{
                                                            backgroundColor: item.category.color || '#6366f1',
                                                            color: '#fff',
                                                        }}
                                                    >
                                                        {item.category.name}
                                                    </Badge>
                                                )}
                                            </div>

                                            {/* Visibility */}
                                            <div className="w-24 hidden lg:block">
                                                {item.is_public ? (
                                                    <Badge variant="outline" className="text-green-600 border-green-600">
                                                        <CheckCircle className="mr-1 h-3 w-3" />
                                                        Public
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="text-orange-600 border-orange-600">
                                                        <XCircle className="mr-1 h-3 w-3" />
                                                        Private
                                                    </Badge>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex w-20 items-center justify-end gap-1">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem asChild>
                                                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                View
                                                            </a>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <a href={item.url} download={item.file_name}>
                                                                <Download className="mr-2 h-4 w-4" />
                                                                Download
                                                            </a>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/admin/media/${item.id}/edit`}>
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleCopyUrl(item)}>
                                                            {copiedId === item.id ? (
                                                                <>
                                                                    <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                                                                    URL Copied!
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Copy className="mr-2 h-4 w-4" />
                                                                    Copy URL
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => handleToggleFeatured(item.id)}>
                                                            <Star className={`mr-2 h-4 w-4 ${item.is_featured ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                                                            {item.is_featured ? 'Remove Featured' : 'Mark Featured'}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleToggleVisibility(item.id)}>
                                                            {item.is_public ? (
                                                                <>
                                                                    <XCircle className="mr-2 h-4 w-4" />
                                                                    Make Private
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <CheckCircle className="mr-2 h-4 w-4" />
                                                                    Make Public
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => handleDelete(item.id)}
                                                            className="text-destructive focus:text-destructive"
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        {/* Pagination */}
                        {media.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-6 py-4">
                                <div className="text-sm text-muted-foreground">
                                    Page {media.current_page} of {media.last_page} ({media.total} total)
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={media.current_page === 1}
                                        onClick={() =>
                                            router.get(
                                                '/admin/media',
                                                { ...filters, page: media.current_page - 1 },
                                                { preserveState: true },
                                            )
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={media.current_page === media.last_page}
                                        onClick={() =>
                                            router.get(
                                                '/admin/media',
                                                { ...filters, page: media.current_page + 1 },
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
