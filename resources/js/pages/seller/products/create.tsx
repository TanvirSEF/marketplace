import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { Auth, Category } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Image as ImageIcon,
    Upload,
} from 'lucide-react';
import { useState } from 'react';

interface ProductFormProps {
    auth: Auth;
    categories: Category[];
}

interface ProductFormData {
    title: string;
    short_description: string;
    long_description: string;
    category_id: string;
    price: string;
    currency: string;
    version: string;
    tech_stack: string[];
    demo_url: string;
    main_image: File | null;
    gallery_images: File[];
    product_file: File | null;
}

export default function CreateProduct({ categories }: ProductFormProps) {
    const { data, setData, post, processing, errors } =
        useForm<ProductFormData>({
            title: '',
            short_description: '',
            long_description: '',
            category_id: '',
            price: '',
            currency: 'USD',
            version: '1.0.0',
            tech_stack: [],
            demo_url: '',
            main_image: null,
            gallery_images: [],
            product_file: null,
        });

    const [techStackInput, setTechStackInput] = useState('');
    const [mainImagePreview, setMainImagePreview] = useState<string | null>(
        null,
    );
    const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/api/seller/products', {
            forceFormData: true,
        });
    };

    const addTechStack = () => {
        if (
            techStackInput.trim() &&
            !data.tech_stack.includes(techStackInput.trim())
        ) {
            setData('tech_stack', [...data.tech_stack, techStackInput.trim()]);
            setTechStackInput('');
        }
    };

    const removeTechStack = (tag: string) => {
        setData(
            'tech_stack',
            data.tech_stack.filter((t) => t !== tag),
        );
    };

    const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('main_image', file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setMainImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleGalleryImagesChange = (
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) {
            setData('gallery_images', [...data.gallery_images, ...files]);

            files.forEach((file) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setGalleryPreviews((prev) => [
                        ...prev,
                        reader.result as string,
                    ]);
                };
                reader.readAsDataURL(file);
            });
        }
    };

    const removeGalleryImage = (index: number) => {
        setData(
            'gallery_images',
            data.gallery_images.filter((_, i) => i !== index),
        );
        setGalleryPreviews(galleryPreviews.filter((_, i) => i !== index));
    };

    return (
        <AppLayout>
            <Head title="Create New Product" />

            <div className="container mx-auto max-w-4xl px-4 py-8">
                {/* Header */}
                <div className="mb-8 flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => window.history.back()}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold">
                            Create New Product
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Add a new product to your store
                        </p>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Basic Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                            <CardDescription>
                                Provide the essential details about your product
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Title */}
                            <div className="space-y-2">
                                <Label htmlFor="title">
                                    Product Title{' '}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                    placeholder="e.g., Premium React Dashboard Template"
                                    required
                                />
                                {errors.title && (
                                    <p className="text-sm text-destructive">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            {/* Short Description */}
                            <div className="space-y-2">
                                <Label htmlFor="short_description">
                                    Short Description{' '}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Textarea
                                    id="short_description"
                                    value={data.short_description}
                                    onChange={(e) =>
                                        setData(
                                            'short_description',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="A brief description (max 200 characters)"
                                    rows={3}
                                    maxLength={200}
                                    required
                                />
                                <p className="text-xs text-muted-foreground">
                                    {data.short_description.length}/200
                                    characters
                                </p>
                                {errors.short_description && (
                                    <p className="text-sm text-destructive">
                                        {errors.short_description}
                                    </p>
                                )}
                            </div>

                            {/* Long Description */}
                            <div className="space-y-2">
                                <Label htmlFor="long_description">
                                    Full Description{' '}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Textarea
                                    id="long_description"
                                    value={data.long_description}
                                    onChange={(e) =>
                                        setData(
                                            'long_description',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Provide a detailed description of your product, its features, and benefits..."
                                    rows={8}
                                    required
                                />
                                {errors.long_description && (
                                    <p className="text-sm text-destructive">
                                        {errors.long_description}
                                    </p>
                                )}
                            </div>

                            {/* Category */}
                            <div className="space-y-2">
                                <Label htmlFor="category">
                                    Category{' '}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Select
                                    value={data.category_id}
                                    onValueChange={(value) =>
                                        setData('category_id', value)
                                    }
                                    required
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category.id}
                                                value={category.id.toString()}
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

                    {/* Pricing & Version */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Pricing & Version</CardTitle>
                            <CardDescription>
                                Set your product's price and version information
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                {/* Price */}
                                <div className="space-y-2">
                                    <Label htmlFor="price">
                                        Price{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <div className="relative">
                                        <span className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                                            $
                                        </span>
                                        <Input
                                            id="price"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.price}
                                            onChange={(e) =>
                                                setData('price', e.target.value)
                                            }
                                            placeholder="29.99"
                                            className="pl-7"
                                            required
                                        />
                                    </div>
                                    {errors.price && (
                                        <p className="text-sm text-destructive">
                                            {errors.price}
                                        </p>
                                    )}
                                </div>

                                {/* Version */}
                                <div className="space-y-2">
                                    <Label htmlFor="version">
                                        Version{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <Input
                                        id="version"
                                        value={data.version}
                                        onChange={(e) =>
                                            setData('version', e.target.value)
                                        }
                                        placeholder="1.0.0"
                                        required
                                    />
                                    {errors.version && (
                                        <p className="text-sm text-destructive">
                                            {errors.version}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Demo URL */}
                            <div className="space-y-2">
                                <Label htmlFor="demo_url">
                                    Demo URL (Optional)
                                </Label>
                                <Input
                                    id="demo_url"
                                    type="url"
                                    value={data.demo_url}
                                    onChange={(e) =>
                                        setData('demo_url', e.target.value)
                                    }
                                    placeholder="https://demo.yourproduct.com"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Provide a live demo or preview link
                                </p>
                                {errors.demo_url && (
                                    <p className="text-sm text-destructive">
                                        {errors.demo_url}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tech Stack */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Tech Stack & Tags</CardTitle>
                            <CardDescription>
                                Add technologies and tags to help buyers find
                                your product
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-2">
                                <Input
                                    value={techStackInput}
                                    onChange={(e) =>
                                        setTechStackInput(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            addTechStack();
                                        }
                                    }}
                                    placeholder="e.g., React, TypeScript, Tailwind CSS"
                                />
                                <Button
                                    type="button"
                                    onClick={addTechStack}
                                    variant="secondary"
                                >
                                    Add
                                </Button>
                            </div>

                            {data.tech_stack.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {data.tech_stack.map((tag) => (
                                        <Badge
                                            key={tag}
                                            variant="secondary"
                                            className="cursor-pointer"
                                            onClick={() => removeTechStack(tag)}
                                        >
                                            {tag} ×
                                        </Badge>
                                    ))}
                                </div>
                            )}

                            {errors.tech_stack && (
                                <p className="text-sm text-destructive">
                                    {errors.tech_stack}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Images */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Product Images</CardTitle>
                            <CardDescription>
                                Upload images to showcase your product
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Main Image */}
                            <div className="space-y-2">
                                <Label>
                                    Main Product Image{' '}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <div className="flex items-start gap-4">
                                    <div className="flex-1">
                                        <label
                                            htmlFor="main_image"
                                            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-6 transition-colors hover:border-primary"
                                        >
                                            <ImageIcon className="mb-2 h-10 w-10 text-muted-foreground" />
                                            <span className="text-sm font-medium">
                                                Click to upload main image
                                            </span>
                                            <span className="mt-1 text-xs text-muted-foreground">
                                                PNG, JPG up to 5MB (1200x800px
                                                recommended)
                                            </span>
                                            <input
                                                id="main_image"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleMainImageChange}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                    {mainImagePreview && (
                                        <div className="relative h-32 w-32 overflow-hidden rounded-lg border">
                                            <img
                                                src={mainImagePreview}
                                                alt="Main product preview"
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    )}
                                </div>
                                {errors.main_image && (
                                    <p className="text-sm text-destructive">
                                        {errors.main_image}
                                    </p>
                                )}
                            </div>

                            {/* Gallery Images */}
                            <div className="space-y-2">
                                <Label>Gallery Images (Optional)</Label>
                                <label
                                    htmlFor="gallery_images"
                                    className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-4 transition-colors hover:border-primary"
                                >
                                    <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                                    <span className="text-sm font-medium">
                                        Add gallery images
                                    </span>
                                    <span className="mt-1 text-xs text-muted-foreground">
                                        Multiple images allowed (up to 5)
                                    </span>
                                    <input
                                        id="gallery_images"
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleGalleryImagesChange}
                                        className="hidden"
                                    />
                                </label>

                                {galleryPreviews.length > 0 && (
                                    <div className="mt-4 grid grid-cols-4 gap-4">
                                        {galleryPreviews.map(
                                            (preview, index) => (
                                                <div
                                                    key={index}
                                                    className="relative aspect-square overflow-hidden rounded-lg border"
                                                >
                                                    <img
                                                        src={preview}
                                                        alt={`Gallery ${index + 1}`}
                                                        className="h-full w-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeGalleryImage(
                                                                index,
                                                            )
                                                        }
                                                        className="absolute top-1 right-1 rounded-full bg-destructive p-1 text-destructive-foreground"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}

                                {errors.gallery_images && (
                                    <p className="text-sm text-destructive">
                                        {errors.gallery_images}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Product File */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Product File</CardTitle>
                            <CardDescription>
                                Upload the main product file that buyers will
                                download
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    Upload your product as a ZIP file. Maximum
                                    size: 100MB. Make sure to include all
                                    necessary files and documentation.
                                </AlertDescription>
                            </Alert>

                            <label
                                htmlFor="product_file"
                                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-8 transition-colors hover:border-primary"
                            >
                                <Upload className="mb-3 h-12 w-12 text-muted-foreground" />
                                <span className="text-sm font-medium">
                                    {data.product_file
                                        ? data.product_file.name
                                        : 'Click to upload product file'}
                                </span>
                                <span className="mt-1 text-xs text-muted-foreground">
                                    ZIP format, up to 100MB
                                </span>
                                <input
                                    id="product_file"
                                    type="file"
                                    accept=".zip"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) setData('product_file', file);
                                    }}
                                    className="hidden"
                                />
                            </label>

                            {errors.product_file && (
                                <p className="text-sm text-destructive">
                                    {errors.product_file}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Submit Actions */}
                    <div className="flex justify-end gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.history.back()}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Creating...' : 'Create Product'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
