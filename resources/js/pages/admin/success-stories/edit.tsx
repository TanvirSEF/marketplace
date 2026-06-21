import { Badge } from '@/components/ui/badge';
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
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft, DollarSign, MapPin, Package, Save, Star, Users } from 'lucide-react';
import { useState } from 'react';

interface Seller {
    id: number;
    display_name: string | null;
    company_name: string | null;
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
    seller_avatar: string | null;
    title: string;
    story_content: string;
    earnings_amount: number | null;
    earnings_period: string | null;
    products_sold: number | null;
    status: 'pending' | 'approved' | 'rejected' | 'featured';
    rejection_reason: string | null;
    is_featured: boolean;
    created_at: string;
    approved_at: string | null;
    seller: Seller | null;
    approver: Approver | null;
}

interface SuccessStoryEditProps {
    story: SuccessStory;
    sellers: Seller[];
}

const statusConfig = {
    pending: { label: 'Pending', variant: 'secondary' as const },
    approved: { label: 'Approved', variant: 'default' as const },
    rejected: { label: 'Rejected', variant: 'destructive' as const },
    featured: { label: 'Featured', variant: 'default' as const },
};

export default function SuccessStoryEdit({ story, sellers }: SuccessStoryEditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Admin', href: '/admin/dashboard' },
        { title: 'Success Stories', href: '/admin/success-stories' },
        { title: 'Edit Story', href: `/admin/success-stories/${story.id}/edit` },
    ];

    const [formData, setFormData] = useState({
        seller_id: String(story.seller_id),
        title: story.title,
        story_content: story.story_content,
        earnings_amount: story.earnings_amount ? String(story.earnings_amount) : '',
        earnings_period: story.earnings_period || '',
        products_sold: story.products_sold ? String(story.products_sold) : '',
        seller_avatar: story.seller_avatar || '',
        seller_avatar_file: null as File | null,
        status: story.status,
        is_featured: story.is_featured,
        location: (story as any).location || '',
        role: (story as any).role || '',
        time_to_success: (story as any).time_to_success || '',
        products_count: (story as any).products_count ? String((story as any).products_count) : '',
        total_sales: (story as any).total_sales ? String((story as any).total_sales) : '',
        quote: (story as any).quote || '',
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
        submitData.append('seller_id', formData.seller_id);
        submitData.append('title', formData.title);
        submitData.append('story_content', formData.story_content);
        submitData.append('earnings_amount', formData.earnings_amount || '');
        submitData.append('earnings_period', formData.earnings_period || '');
        submitData.append('products_sold', formData.products_sold || '');
        submitData.append('seller_avatar', formData.seller_avatar || '');
        submitData.append('status', formData.status);
        submitData.append('is_featured', formData.is_featured ? '1' : '0');
        submitData.append('location', formData.location || '');
        submitData.append('role', formData.role || '');
        submitData.append('time_to_success', formData.time_to_success || '');
        submitData.append('products_count', formData.products_count || '0');
        submitData.append('total_sales', formData.total_sales || '0');
        submitData.append('quote', formData.quote || '');

        // Append file if selected
        if (formData.seller_avatar_file) {
            submitData.append('seller_avatar_file', formData.seller_avatar_file);
        }

        router.post(`/api/admin/success-stories/${story.id}`, submitData, {
            forceFormData: true,
            onSuccess: () => {
                router.visit('/admin/success-stories');
            },
            onError: (errors) => {
                setErrors(errors);
                setIsSubmitting(false);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit: ${story.title}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => router.visit('/admin/success-stories')}
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                Edit Success Story
                            </h1>
                            <p className="text-muted-foreground">
                                Update success story content and settings.
                            </p>
                        </div>
                    </div>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                        <Save className="mr-2 h-4 w-4" />
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>

                {/* Story Info Bar */}
                <Card>
                    <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                        <div className="flex flex-wrap items-center gap-4">
                            <div>
                                <span className="text-sm text-muted-foreground">ID:</span>
                                <span className="ml-1 font-medium">{story.id}</span>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground">Seller:</span>
                                <span className="ml-1 font-medium">{story.seller_name}</span>
                            </div>
                            <div>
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
                            </div>
                            {story.is_featured && (
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            Created: {new Date(story.created_at).toLocaleDateString()}
                            {story.approver && (
                                <span className="ml-4">
                                    Approved by: {story.approver.name}
                                </span>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Star className="h-5 w-5" />
                                    Story Details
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
                                        placeholder="Enter story title"
                                        className={errors.title ? 'border-destructive' : ''}
                                    />
                                    {errors.title && (
                                        <p className="text-sm text-destructive">{errors.title}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="story_content">
                                        Story Content <span className="text-destructive">*</span>
                                    </Label>
                                    <div className={errors.story_content ? 'rounded-md border border-destructive' : ''}>
                                        <RichTextEditor
                                            value={formData.story_content}
                                            onChange={(value) =>
                                                setFormData({ ...formData, story_content: value })
                                            }
                                            placeholder="Write the success story here..."
                                            minHeight="300px"
                                            maxHeight="500px"
                                        />
                                    </div>
                                    {errors.story_content && (
                                        <p className="text-sm text-destructive">{errors.story_content}</p>
                                    )}
                                </div>

                                {story.rejection_reason && (
                                    <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4">
                                        <p className="text-sm font-medium text-destructive">
                                            Rejection Reason:
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {story.rejection_reason}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <DollarSign className="h-5 w-5" />
                                    Earnings Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="earnings_amount">Earnings Amount</Label>
                                        <Input
                                            id="earnings_amount"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={formData.earnings_amount}
                                            onChange={(e) =>
                                                setFormData({ ...formData, earnings_amount: e.target.value })
                                            }
                                            placeholder="e.g., 50000"
                                            className={errors.earnings_amount ? 'border-destructive' : ''}
                                        />
                                        {errors.earnings_amount && (
                                            <p className="text-sm text-destructive">{errors.earnings_amount}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="earnings_period">Earnings Period</Label>
                                        <Input
                                            id="earnings_period"
                                            value={formData.earnings_period}
                                            onChange={(e) =>
                                                setFormData({ ...formData, earnings_period: e.target.value })
                                            }
                                            placeholder="e.g., First 6 months"
                                            className={errors.earnings_period ? 'border-destructive' : ''}
                                        />
                                        {errors.earnings_period && (
                                            <p className="text-sm text-destructive">{errors.earnings_period}</p>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Package className="h-5 w-5" />
                                    Sales Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="products_sold">Products Sold</Label>
                                        <Input
                                            id="products_sold"
                                            type="number"
                                            min="0"
                                            value={formData.products_sold}
                                            onChange={(e) =>
                                                setFormData({ ...formData, products_sold: e.target.value })
                                            }
                                            placeholder="e.g., 150"
                                            className={errors.products_sold ? 'border-destructive' : ''}
                                        />
                                        {errors.products_sold && (
                                            <p className="text-sm text-destructive">{errors.products_sold}</p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="products_count">Products Count</Label>
                                        <Input
                                            id="products_count"
                                            type="number"
                                            min="0"
                                            value={formData.products_count}
                                            onChange={(e) =>
                                                setFormData({ ...formData, products_count: e.target.value })
                                            }
                                            placeholder="e.g., 25"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="total_sales">Total Sales</Label>
                                        <Input
                                            id="total_sales"
                                            type="number"
                                            min="0"
                                            value={formData.total_sales}
                                            onChange={(e) =>
                                                setFormData({ ...formData, total_sales: e.target.value })
                                            }
                                            placeholder="e.g., 5000"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="h-5 w-5" />
                                    Seller Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="location">Location</Label>
                                        <Input
                                            id="location"
                                            value={formData.location}
                                            onChange={(e) =>
                                                setFormData({ ...formData, location: e.target.value })
                                            }
                                            placeholder="e.g., New York, USA"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="role">Role</Label>
                                        <Input
                                            id="role"
                                            value={formData.role}
                                            onChange={(e) =>
                                                setFormData({ ...formData, role: e.target.value })
                                            }
                                            placeholder="e.g., WordPress Developer"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="time_to_success">Time to Success</Label>
                                        <Input
                                            id="time_to_success"
                                            value={formData.time_to_success}
                                            onChange={(e) =>
                                                setFormData({ ...formData, time_to_success: e.target.value })
                                            }
                                            placeholder="e.g., 2 years"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    Quote
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <Label htmlFor="quote">Seller Quote</Label>
                                    <textarea
                                        id="quote"
                                        value={formData.quote}
                                        onChange={(e) =>
                                            setFormData({ ...formData, quote: e.target.value })
                                        }
                                        placeholder="e.g., Dev Market changed my life..."
                                        rows={3}
                                        className="flex w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
                                    <Label htmlFor="status">
                                        Status <span className="text-destructive">*</span>
                                    </Label>
                                    <Select
                                        value={formData.status}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, status: value as 'pending' | 'approved' | 'rejected' | 'featured' })
                                        }
                                    >
                                        <SelectTrigger className={errors.status ? 'border-destructive' : ''}>
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="approved">Approved</SelectItem>
                                            <SelectItem value="rejected">Rejected</SelectItem>
                                            <SelectItem value="featured">Featured</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.status && (
                                        <p className="text-sm text-destructive">{errors.status}</p>
                                    )}
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_featured"
                                        checked={formData.is_featured}
                                        onCheckedChange={(checked) =>
                                            setFormData({ ...formData, is_featured: checked as boolean })
                                        }
                                    />
                                    <Label htmlFor="is_featured">Featured Story</Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Seller</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <Label htmlFor="seller_id">
                                        Select Seller <span className="text-destructive">*</span>
                                    </Label>
                                    <Select
                                        value={formData.seller_id}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, seller_id: value })
                                        }
                                    >
                                        <SelectTrigger className={errors.seller_id ? 'border-destructive' : ''}>
                                            <SelectValue placeholder="Select a seller" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {sellers.map((seller) => (
                                                <SelectItem key={seller.id} value={String(seller.id)}>
                                                    {seller.display_name || seller.user.name}
                                                    {seller.company_name && ` (${seller.company_name})`}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.seller_id && (
                                        <p className="text-sm text-destructive">{errors.seller_id}</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Seller Avatar</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ImageUpload
                                    value={formData.seller_avatar}
                                    onChange={(url) =>
                                        setFormData(prev => ({ ...prev, seller_avatar: url }))
                                    }
                                    onFileSelect={(file) =>
                                        setFormData(prev => ({ ...prev, seller_avatar_file: file }))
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
