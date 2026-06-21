import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ImageUpload } from '@/components/ui/image-upload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft, FileText, Save } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Blog', href: '/admin/blog' },
    { title: 'Create Post', href: '/admin/blog/create' },
];

interface BlogCategory {
    id: number;
    name: string;
}

interface BlogTag {
    id: number;
    name: string;
}

interface BlogCreateProps {
    categories: BlogCategory[];
    tags: BlogTag[];
}

export default function BlogCreate({ categories }: BlogCreateProps) {
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        featured_image: '',
        featured_image_file: null as File | null,
        category_id: '',
        status: 'draft',
        is_featured: false,
        published_at: '',
        meta_title: '',
        meta_description: '',
        tags: [] as number[],
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = (e?: React.FormEvent | React.MouseEvent) => {
        e?.preventDefault();

        if (isSubmitting) return;

        if (!formData.title.trim()) {
            setErrors({ title: 'The title field is required.' });
            return;
        }

        if (!formData.excerpt.trim()) {
            setErrors({ excerpt: 'The excerpt field is required.' });
            return;
        }

        if (!formData.content.trim()) {
            setErrors({ content: 'The content field is required.' });
            return;
        }

        if (!formData.category_id) {
            setErrors({ category_id: 'Please select a category.' });
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('slug', formData.slug || '');
        submitData.append('excerpt', formData.excerpt);
        submitData.append('content', formData.content);
        submitData.append('featured_image', formData.featured_image || '');
        submitData.append('category_id', formData.category_id);
        submitData.append('status', formData.status);
        submitData.append('is_featured', formData.is_featured ? '1' : '0');
        submitData.append('published_at', formData.published_at || '');
        submitData.append('meta_title', formData.meta_title || '');
        submitData.append('meta_description', formData.meta_description || '');
        formData.tags.forEach((tagId) => {
            submitData.append('tags[]', String(tagId));
        });

        if (formData.featured_image_file) {
            submitData.append(
                'featured_image_file',
                formData.featured_image_file,
            );
        }

        router.post('/api/admin/blog', submitData, {
            forceFormData: true,
            onSuccess: () => {
                router.visit('/admin/blog');
            },
            onError: (errors) => {
                setErrors(errors);
                setIsSubmitting(false);
            },
            onFinish: () => {
                setIsSubmitting(false);
            },
        });
    };

    const generateSlug = () => {
        if (formData.title && !formData.slug) {
            setFormData((prev) => ({
                ...prev,
                slug: prev.title
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, ''),
            }));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Blog Post" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => router.visit('/admin/blog')}
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                Create Blog Post
                            </h1>
                            <p className="text-muted-foreground">
                                Create a new blog post for your audience.
                            </p>
                        </div>
                    </div>
                    <Button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                    >
                        <Save className="mr-2 h-4 w-4" />
                        {isSubmitting ? 'Saving...' : 'Save Post'}
                    </Button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="grid gap-6 lg:grid-cols-3"
                >
                    {/* Main Content */}
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Content
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">
                                        Title{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <Input
                                        id="title"
                                        value={formData.title}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                title: e.target.value,
                                            })
                                        }
                                        onBlur={generateSlug}
                                        placeholder="Enter post title"
                                        className={
                                            errors.title
                                                ? 'border-destructive'
                                                : ''
                                        }
                                    />
                                    {errors.title && (
                                        <p className="text-sm text-destructive">
                                            {errors.title}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="slug">Slug</Label>
                                    <Input
                                        id="slug"
                                        value={formData.slug}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                slug: e.target.value,
                                            })
                                        }
                                        placeholder="post-url-slug"
                                        className={
                                            errors.slug
                                                ? 'border-destructive'
                                                : ''
                                        }
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Leave empty to auto-generate from title
                                    </p>
                                    {errors.slug && (
                                        <p className="text-sm text-destructive">
                                            {errors.slug}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="excerpt">
                                        Excerpt{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <Textarea
                                        id="excerpt"
                                        value={formData.excerpt}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                excerpt: e.target.value,
                                            })
                                        }
                                        placeholder="Brief summary of the post"
                                        rows={3}
                                        className={
                                            errors.excerpt
                                                ? 'border-destructive'
                                                : ''
                                        }
                                    />
                                    {errors.excerpt && (
                                        <p className="text-sm text-destructive">
                                            {errors.excerpt}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="content">
                                        Content{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <div
                                        className={
                                            errors.content
                                                ? 'rounded-md border border-destructive'
                                                : ''
                                        }
                                    >
                                        <RichTextEditor
                                            value={formData.content}
                                            onChange={(value) =>
                                                setFormData({
                                                    ...formData,
                                                    content: value,
                                                })
                                            }
                                            placeholder="Write your blog post content here..."
                                            minHeight="400px"
                                            maxHeight="600px"
                                        />
                                    </div>
                                    {errors.content && (
                                        <p className="text-sm text-destructive">
                                            {errors.content}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>SEO Settings</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="meta_title">
                                        Meta Title
                                    </Label>
                                    <Input
                                        id="meta_title"
                                        value={formData.meta_title}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                meta_title: e.target.value,
                                            })
                                        }
                                        placeholder="SEO title"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="meta_description">
                                        Meta Description
                                    </Label>
                                    <Textarea
                                        id="meta_description"
                                        value={formData.meta_description}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                meta_description:
                                                    e.target.value,
                                            })
                                        }
                                        placeholder="SEO description"
                                        rows={2}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Publishing</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={formData.status}
                                        onValueChange={(value) =>
                                            setFormData({
                                                ...formData,
                                                status: value,
                                            })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="draft">
                                                Draft
                                            </SelectItem>
                                            <SelectItem value="published">
                                                Published
                                            </SelectItem>
                                            <SelectItem value="archived">
                                                Archived
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="published_at">
                                        Publish Date
                                    </Label>
                                    <Input
                                        id="published_at"
                                        type="datetime-local"
                                        value={formData.published_at}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                published_at: e.target.value,
                                            })
                                        }
                                    />
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_featured"
                                        checked={formData.is_featured}
                                        onCheckedChange={(checked) =>
                                            setFormData({
                                                ...formData,
                                                is_featured: checked as boolean,
                                            })
                                        }
                                    />
                                    <Label htmlFor="is_featured">
                                        Featured Post
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Category & Tags</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="category_id">
                                        Category{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <Select
                                        value={formData.category_id}
                                        onValueChange={(value) =>
                                            setFormData({
                                                ...formData,
                                                category_id: value,
                                            })
                                        }
                                    >
                                        <SelectTrigger
                                            className={
                                                errors.category_id
                                                    ? 'border-destructive'
                                                    : ''
                                            }
                                        >
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((category) => (
                                                <SelectItem
                                                    key={category.id}
                                                    value={String(category.id)}
                                                >
                                                    {category.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.category_id && (
                                        <p className="text-sm text-destructive">
                                            {errors.category_id}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Featured Image</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ImageUpload
                                    value={formData.featured_image}
                                    onChange={(url) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            featured_image: url,
                                        }))
                                    }
                                    onFileSelect={(file) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            featured_image_file: file,
                                        }))
                                    }
                                    placeholder="Enter image URL or upload a file"
                                />
                            </CardContent>
                        </Card>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
