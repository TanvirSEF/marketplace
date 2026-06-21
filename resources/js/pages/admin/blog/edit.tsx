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

interface BlogCategory {
    id: number;
    name: string;
}

interface BlogTag {
    id: number;
    name: string;
}

interface BlogPost {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    featured_image: string | null;
    category_id: number;
    status: 'draft' | 'published' | 'archived';
    is_featured: boolean;
    published_at: string | null;
    meta_title: string | null;
    meta_description: string | null;
    tags: BlogTag[];
}

interface BlogEditProps {
    post: BlogPost;
    categories: BlogCategory[];
    tags: BlogTag[];
}

export default function BlogEdit({ post, categories }: BlogEditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Admin', href: '/admin/dashboard' },
        { title: 'Blog', href: '/admin/blog' },
        { title: 'Edit Post', href: `/admin/blog/${post.id}/edit` },
    ];

    const [formData, setFormData] = useState({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        featured_image: post.featured_image || '',
        featured_image_file: null as File | null,
        category_id: String(post.category_id),
        status: post.status,
        is_featured: post.is_featured,
        published_at: post.published_at
            ? new Date(post.published_at).toISOString().slice(0, 16)
            : '',
        meta_title: post.meta_title || '',
        meta_description: post.meta_description || '',
        tags: post.tags.map((t) => t.id),
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        // Use FormData for file upload support
        const submitData = new FormData();
        submitData.append('_method', 'PUT');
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

        // Append file if selected
        if (formData.featured_image_file) {
            submitData.append('featured_image_file', formData.featured_image_file);
        }

        router.post(`/api/admin/blog/${post.id}`, submitData, {
            forceFormData: true,
            onSuccess: () => {
                router.visit('/admin/blog');
            },
            onError: (errors) => {
                setErrors(errors);
                setIsSubmitting(false);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit: ${post.title}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" onClick={() => router.visit('/admin/blog')}>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                Edit Blog Post
                            </h1>
                            <p className="text-muted-foreground">
                                Update blog post content and settings.
                            </p>
                        </div>
                    </div>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                        <Save className="mr-2 h-4 w-4" />
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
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
                                        Title <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="title"
                                        value={formData.title}
                                        onChange={(e) =>
                                            setFormData({ ...formData, title: e.target.value })
                                        }
                                        placeholder="Enter post title"
                                        className={errors.title ? 'border-destructive' : ''}
                                    />
                                    {errors.title && (
                                        <p className="text-sm text-destructive">{errors.title}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="slug">Slug</Label>
                                    <Input
                                        id="slug"
                                        value={formData.slug}
                                        onChange={(e) =>
                                            setFormData({ ...formData, slug: e.target.value })
                                        }
                                        placeholder="post-url-slug"
                                        className={errors.slug ? 'border-destructive' : ''}
                                    />
                                    {errors.slug && (
                                        <p className="text-sm text-destructive">{errors.slug}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="excerpt">
                                        Excerpt <span className="text-destructive">*</span>
                                    </Label>
                                    <Textarea
                                        id="excerpt"
                                        value={formData.excerpt}
                                        onChange={(e) =>
                                            setFormData({ ...formData, excerpt: e.target.value })
                                        }
                                        placeholder="Brief summary of the post"
                                        rows={3}
                                        className={errors.excerpt ? 'border-destructive' : ''}
                                    />
                                    {errors.excerpt && (
                                        <p className="text-sm text-destructive">{errors.excerpt}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="content">
                                        Content <span className="text-destructive">*</span>
                                    </Label>
                                    <div className={errors.content ? 'rounded-md border border-destructive' : ''}>
                                        <RichTextEditor
                                            value={formData.content}
                                            onChange={(value) =>
                                                setFormData({ ...formData, content: value })
                                            }
                                            placeholder="Write your blog post content here..."
                                            minHeight="400px"
                                            maxHeight="600px"
                                        />
                                    </div>
                                    {errors.content && (
                                        <p className="text-sm text-destructive">{errors.content}</p>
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
                                    <Label htmlFor="meta_title">Meta Title</Label>
                                    <Input
                                        id="meta_title"
                                        value={formData.meta_title}
                                        onChange={(e) =>
                                            setFormData({ ...formData, meta_title: e.target.value })
                                        }
                                        placeholder="SEO title"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="meta_description">Meta Description</Label>
                                    <Textarea
                                        id="meta_description"
                                        value={formData.meta_description}
                                        onChange={(e) =>
                                            setFormData({ ...formData, meta_description: e.target.value })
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
                                            setFormData({ ...formData, status: value as 'draft' | 'published' | 'archived' })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="published">Published</SelectItem>
                                            <SelectItem value="archived">Archived</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="published_at">Publish Date</Label>
                                    <Input
                                        id="published_at"
                                        type="datetime-local"
                                        value={formData.published_at}
                                        onChange={(e) =>
                                            setFormData({ ...formData, published_at: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_featured"
                                        checked={formData.is_featured}
                                        onCheckedChange={(checked) =>
                                            setFormData({ ...formData, is_featured: checked as boolean })
                                        }
                                    />
                                    <Label htmlFor="is_featured">Featured Post</Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Category</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="category_id">
                                        Category <span className="text-destructive">*</span>
                                    </Label>
                                    <Select
                                        value={formData.category_id}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, category_id: value })
                                        }
                                    >
                                        <SelectTrigger className={errors.category_id ? 'border-destructive' : ''}>
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((category) => (
                                                <SelectItem key={category.id} value={String(category.id)}>
                                                    {category.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.category_id && (
                                        <p className="text-sm text-destructive">{errors.category_id}</p>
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
                                        setFormData(prev => ({ ...prev, featured_image: url }))
                                    }
                                    onFileSelect={(file) =>
                                        setFormData(prev => ({ ...prev, featured_image_file: file }))
                                    }
                                    previewUrl={post.featured_image || undefined}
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
