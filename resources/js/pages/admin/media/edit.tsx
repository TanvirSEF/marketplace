import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle,
    Download,
    Eye,
    File,
    FileImage,
    FileText,
    FileVideo,
    Music,
    Save,
    Star,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Media', href: '/admin/media' },
    { title: 'Edit', href: '#' },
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
    metadata: Record<string, unknown> | null;
    category: {
        id: number;
        name: string;
        color: string;
    } | null;
    uploader: {
        id: number;
        name: string;
        email: string;
    };
    created_at: string;
    updated_at: string;
}

interface MediaCategory {
    id: number;
    name: string;
}

interface MediaEditProps {
    media: MediaItem;
    categories: MediaCategory[];
}

const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

export default function MediaEdit({ media, categories }: MediaEditProps) {
    const [formData, setFormData] = useState({
        title: media.title,
        description: media.description || '',
        category_id: media.category?.id ? String(media.category.id) : 'none',
        alt_text: media.alt_text || '',
        is_public: media.is_public,
        is_featured: media.is_featured,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        const submitData = {
            ...formData,
            category_id: formData.category_id === 'none' ? null : formData.category_id,
        };

        router.put(`/api/admin/media/${media.id}`, submitData, {
            onSuccess: () => {
                router.visit('/admin/media');
            },
            onError: (errs) => {
                setErrors(errs);
                setIsSubmitting(false);
            },
        });
    };

    const getFileIcon = () => {
        switch (media.file_type) {
            case 'image':
                return <FileImage className="h-12 w-12 text-blue-500" />;
            case 'video':
                return <FileVideo className="h-12 w-12 text-purple-500" />;
            case 'audio':
                return <Music className="h-12 w-12 text-green-500" />;
            case 'document':
                return <FileText className="h-12 w-12 text-orange-500" />;
            default:
                return <File className="h-12 w-12 text-gray-500" />;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit: ${media.title}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/admin/media">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Media
                            </Link>
                        </Button>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" asChild>
                            <a href={media.url} target="_blank" rel="noopener noreferrer">
                                <Eye className="mr-2 h-4 w-4" />
                                Preview
                            </a>
                        </Button>
                        <Button variant="outline" asChild>
                            <a href={media.url} download={media.file_name}>
                                <Download className="mr-2 h-4 w-4" />
                                Download
                            </a>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Preview & Info */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Preview Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Preview</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="aspect-square overflow-hidden rounded-lg bg-muted">
                                    {media.file_type === 'image' ? (
                                        <img
                                            src={media.url}
                                            alt={media.alt_text || media.title}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center">
                                            {getFileIcon()}
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* File Info Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">File Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Type</span>
                                    <Badge variant="outline" className="capitalize">
                                        {media.file_type}
                                    </Badge>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">MIME Type</span>
                                    <span className="text-sm font-mono">{media.mime_type}</span>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Extension</span>
                                    <span className="text-sm font-mono uppercase">{media.extension}</span>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Size</span>
                                    <span className="text-sm">{media.human_file_size}</span>
                                </div>
                                {media.dimensions && (
                                    <>
                                        <Separator />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">Dimensions</span>
                                            <span className="text-sm">{media.dimensions}</span>
                                        </div>
                                    </>
                                )}
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Uploaded By</span>
                                    <span className="text-sm">{media.uploader?.name}</span>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Uploaded</span>
                                    <span className="text-sm">{formatDate(media.created_at)}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Edit Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit}>
                            <Card>
                                <CardHeader>
                                    <CardTitle>Edit Media</CardTitle>
                                    <CardDescription>
                                        Update the details for this media file.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="title">Title *</Label>
                                        <Input
                                            id="title"
                                            value={formData.title}
                                            onChange={(e) =>
                                                setFormData({ ...formData, title: e.target.value })
                                            }
                                            placeholder="Enter a title..."
                                            className={errors.title ? 'border-destructive' : ''}
                                        />
                                        {errors.title && (
                                            <p className="text-sm text-destructive">{errors.title}</p>
                                        )}
                                    </div>

                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="category">Category</Label>
                                            <Select
                                                value={formData.category_id}
                                                onValueChange={(value) =>
                                                    setFormData({ ...formData, category_id: value })
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a category" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">No Category</SelectItem>
                                                    {categories.map((category) => (
                                                        <SelectItem key={category.id} value={String(category.id)}>
                                                            {category.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="alt_text">Alt Text</Label>
                                            <Input
                                                id="alt_text"
                                                value={formData.alt_text}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, alt_text: e.target.value })
                                                }
                                                placeholder="Enter alt text..."
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Describes the image for screen readers
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="description">Description</Label>
                                        <Textarea
                                            id="description"
                                            value={formData.description}
                                            onChange={(e) =>
                                                setFormData({ ...formData, description: e.target.value })
                                            }
                                            placeholder="Enter a description..."
                                            rows={4}
                                        />
                                    </div>

                                    <Separator />

                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="is_public"
                                                checked={formData.is_public}
                                                onCheckedChange={(checked) =>
                                                    setFormData({ ...formData, is_public: checked as boolean })
                                                }
                                            />
                                            <div>
                                                <Label htmlFor="is_public" className="cursor-pointer">
                                                    Public Access
                                                </Label>
                                                <p className="text-sm text-muted-foreground">
                                                    Make this file publicly accessible
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="is_featured"
                                                checked={formData.is_featured}
                                                onCheckedChange={(checked) =>
                                                    setFormData({ ...formData, is_featured: checked as boolean })
                                                }
                                            />
                                            <div>
                                                <Label htmlFor="is_featured" className="cursor-pointer">
                                                    Featured
                                                </Label>
                                                <p className="text-sm text-muted-foreground">
                                                    Mark as a featured media item
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Status Badges */}
                                    <div className="flex flex-wrap gap-2">
                                        {formData.is_public ? (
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
                                        {formData.is_featured && (
                                            <Badge className="bg-yellow-500">
                                                <Star className="mr-1 h-3 w-3 fill-current" />
                                                Featured
                                            </Badge>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Submit Buttons */}
                            <div className="mt-6 flex items-center justify-end gap-4">
                                <Button variant="outline" asChild disabled={isSubmitting}>
                                    <Link href="/admin/media">Cancel</Link>
                                </Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    <Save className="mr-2 h-4 w-4" />
                                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
