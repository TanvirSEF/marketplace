import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Edit, FolderTree, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Categories', href: '/admin/categories' },
];

interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    parent_category_id: number | null;
    image_url: string | null;
    sort_order: number;
    products_count: number;
    parent?: {
        id: number;
        name: string;
    } | null;
}

interface CategoriesProps {
    categories: {
        data: Category[];
        current_page: number;
        last_page: number;
        total: number;
    };
    parentCategories: Category[];
    filters: {
        search?: string;
        parent?: string;
    };
}

export default function Categories({ categories, parentCategories, filters }: CategoriesProps) {
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');
    const [parentFilter, setParentFilter] = useState(filters?.parent || 'all');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        parent_category_id: '',
        image_url: '',
        sort_order: 0,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSearch = () => {
        router.get(
            '/admin/categories',
            { search: searchQuery || undefined, parent: parentFilter !== 'all' ? parentFilter : undefined },
            { preserveState: true },
        );
    };

    const handleParentFilterChange = (value: string) => {
        setParentFilter(value);
        router.get(
            '/admin/categories',
            { search: searchQuery || undefined, parent: value !== 'all' ? value : undefined },
            { preserveState: true },
        );
    };

    const openCreateDialog = () => {
        setFormData({
            name: '',
            slug: '',
            description: '',
            parent_category_id: '',
            image_url: '',
            sort_order: 0,
        });
        setErrors({});
        setIsCreateOpen(true);
    };

    const openEditDialog = (category: Category) => {
        setSelectedCategory(category);
        setFormData({
            name: category.name,
            slug: category.slug,
            description: category.description || '',
            parent_category_id: category.parent_category_id?.toString() || '',
            image_url: category.image_url || '',
            sort_order: category.sort_order,
        });
        setErrors({});
        setIsEditOpen(true);
    };

    const generateSlug = (name: string) => {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
    };

    const handleSubmit = (isEdit: boolean) => {
        const url = isEdit
            ? `/api/admin/categories/${selectedCategory?.id}`
            : '/api/admin/categories';
        const method = isEdit ? 'put' : 'post';

        const data = {
            ...formData,
            slug: formData.slug || generateSlug(formData.name),
            parent_category_id: formData.parent_category_id || null,
            sort_order: parseInt(formData.sort_order.toString()) || 0,
        };

        router[method](url, data, {
            onSuccess: () => {
                setIsCreateOpen(false);
                setIsEditOpen(false);
                router.reload();
            },
            onError: (err) => {
                setErrors(err);
            },
        });
    };

    const handleDelete = (categoryId: number) => {
        if (confirm('Are you sure you want to delete this category?')) {
            router.delete(`/api/admin/categories/${categoryId}`, {
                onSuccess: () => router.reload(),
            });
        }
    };



    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Product Categories" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                Product Categories
                            </h1>
                            <p className="text-muted-foreground">
                                Manage product categories and organization.
                            </p>
                        </div>
                    </div>
                    <Button onClick={openCreateDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Category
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
                                    placeholder="Search categories..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    className="pl-9"
                                />
                            </div>
                            <Select value={parentFilter} onValueChange={handleParentFilterChange}>
                                <SelectTrigger className="w-full sm:w-64">
                                    <SelectValue placeholder="Filter by parent" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    <SelectItem value="root">Root Categories Only</SelectItem>
                                    {parentCategories.map((category) => (
                                        <SelectItem key={category.id} value={category.id.toString()}>
                                            Under: {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button onClick={handleSearch}>Search</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Categories Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FolderTree className="h-5 w-5" />
                            Categories
                            <Badge variant="secondary" className="ml-2">
                                {categories.total} Total
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {categories.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <FolderTree className="mb-4 h-12 w-12 text-muted-foreground" />
                                <p className="text-lg font-medium text-muted-foreground">
                                    No categories found
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {filters?.search || filters?.parent
                                        ? 'Try adjusting your filters'
                                        : 'Create your first category to get started'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Category</TableHead>
                                            <TableHead>Slug</TableHead>
                                            <TableHead>Parent</TableHead>
                                            <TableHead>Products</TableHead>
                                            <TableHead>Sort Order</TableHead>
                                            <TableHead className="w-24">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {categories.data.map((category) => (
                                            <TableRow key={category.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        {category.image_url && (
                                                            <img
                                                                src={category.image_url}
                                                                alt={category.name}
                                                                className="h-10 w-10 rounded object-cover"
                                                            />
                                                        )}
                                                        <div>
                                                            <p className="font-medium">{category.name}</p>
                                                            {category.description && (
                                                                <p className="max-w-xs truncate text-xs text-muted-foreground">
                                                                    {category.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <code className="rounded bg-muted px-2 py-1 text-xs">
                                                        {category.slug}
                                                    </code>
                                                </TableCell>
                                                <TableCell>
                                                    {category.parent ? (
                                                        <Badge variant="outline">
                                                            {category.parent.name}
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-sm text-muted-foreground">
                                                            Root
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={category.products_count > 0 ? 'default' : 'secondary'}>
                                                        {category.products_count} products
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>{category.sort_order}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => openEditDialog(category)}
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDelete(category.id)}
                                                            disabled={category.products_count > 0}
                                                            className="text-destructive hover:text-destructive disabled:opacity-50"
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
                        {categories.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-6 py-4">
                                <div className="text-sm text-muted-foreground">
                                    Page {categories.current_page} of {categories.last_page}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={categories.current_page === 1}
                                        onClick={() =>
                                            router.get(
                                                '/admin/categories',
                                                { ...(filters || {}), page: categories.current_page - 1 },
                                                { preserveState: true },
                                            )
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={categories.current_page === categories.last_page}
                                        onClick={() =>
                                            router.get(
                                                '/admin/categories',
                                                { ...(filters || {}), page: categories.current_page + 1 },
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

                {/* Create Dialog */}
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Create Category</DialogTitle>
                            <DialogDescription>
                                Add a new product category.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="create-name">
                                    Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="create-name"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                    placeholder="e.g., Premium Themes"
                                    className={errors.name ? 'border-destructive' : ''}
                                />
                                {errors.name && (
                                    <p className="text-sm text-destructive">{errors.name}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="create-slug">Slug</Label>
                                <Input
                                    id="create-slug"
                                    value={formData.slug}
                                    onChange={(e) =>
                                        setFormData({ ...formData, slug: e.target.value })
                                    }
                                    placeholder="auto-generated-if-empty"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Leave empty to auto-generate from name
                                </p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="create-description">Description</Label>
                                <Textarea
                                    id="create-description"
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    placeholder="Brief description of the category"
                                    rows={2}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="create-parent">Parent Category</Label>
                                <Select
                                    value={formData.parent_category_id || 'none'}
                                    onValueChange={(value) =>
                                        setFormData({ ...formData, parent_category_id: value === 'none' ? '' : value })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select parent (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">None (Root Category)</SelectItem>
                                        {parentCategories.map((category) => (
                                            <SelectItem key={category.id} value={category.id.toString()}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="create-image">Image URL</Label>
                                <Input
                                    id="create-image"
                                    value={formData.image_url}
                                    onChange={(e) =>
                                        setFormData({ ...formData, image_url: e.target.value })
                                    }
                                    placeholder="https://example.com/image.jpg"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="create-sort_order">Sort Order</Label>
                                <Input
                                    id="create-sort_order"
                                    type="number"
                                    min={0}
                                    value={formData.sort_order}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            sort_order: parseInt(e.target.value) || 0,
                                        })
                                    }
                                />
                                <p className="text-xs text-muted-foreground">
                                    Lower numbers appear first
                                </p>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={() => handleSubmit(false)}>Create Category</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Edit Dialog */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Edit Category</DialogTitle>
                            <DialogDescription>
                                Update the category details.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">
                                    Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="edit-name"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                    className={errors.name ? 'border-destructive' : ''}
                                />
                                {errors.name && (
                                    <p className="text-sm text-destructive">{errors.name}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-slug">Slug</Label>
                                <Input
                                    id="edit-slug"
                                    value={formData.slug}
                                    onChange={(e) =>
                                        setFormData({ ...formData, slug: e.target.value })
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-description">Description</Label>
                                <Textarea
                                    id="edit-description"
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    rows={2}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-parent">Parent Category</Label>
                                <Select
                                    value={formData.parent_category_id || 'none'}
                                    onValueChange={(value) =>
                                        setFormData({ ...formData, parent_category_id: value === 'none' ? '' : value })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select parent (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">None (Root Category)</SelectItem>
                                        {parentCategories
                                            .filter((c) => c.id !== selectedCategory?.id)
                                            .map((category) => (
                                                <SelectItem key={category.id} value={category.id.toString()}>
                                                    {category.name}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-image">Image URL</Label>
                                <Input
                                    id="edit-image"
                                    value={formData.image_url}
                                    onChange={(e) =>
                                        setFormData({ ...formData, image_url: e.target.value })
                                    }
                                    placeholder="https://example.com/image.jpg"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-sort_order">Sort Order</Label>
                                <Input
                                    id="edit-sort_order"
                                    type="number"
                                    min={0}
                                    value={formData.sort_order}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            sort_order: parseInt(e.target.value) || 0,
                                        })
                                    }
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={() => handleSubmit(true)}>Save Changes</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
