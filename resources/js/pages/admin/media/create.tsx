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
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CloudUpload,
    File,
    FileImage,
    FileText,
    FileVideo,
    Music,
    Upload,
    X,
} from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Media', href: '/admin/media' },
    { title: 'Upload', href: '/admin/media/create' },
];

interface MediaCategory {
    id: number;
    name: string;
}

interface MediaCreateProps {
    categories: MediaCategory[];
}

interface FilePreview {
    file: File;
    preview: string | null;
    type: 'image' | 'document' | 'video' | 'audio' | 'other';
}

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const ALLOWED_TYPES = {
    image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'text/csv'],
    video: ['video/mp4', 'video/webm', 'video/quicktime'],
    audio: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/aac'],
};

const getFileType = (mimeType: string): 'image' | 'document' | 'video' | 'audio' | 'other' => {
    for (const [type, mimes] of Object.entries(ALLOWED_TYPES)) {
        if (mimes.includes(mimeType)) {
            return type as 'image' | 'document' | 'video' | 'audio';
        }
    }
    return 'other';
};

const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function MediaCreate({ categories }: MediaCreateProps) {
    const [files, setFiles] = useState<FilePreview[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category_id: '',
        alt_text: '',
        is_public: true,
    });

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const droppedFiles = Array.from(e.dataTransfer.files);
        addFiles(droppedFiles);
    }, []);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files);
            addFiles(selectedFiles);
        }
    }, []);

    const addFiles = (newFiles: File[]) => {
        const validFiles: FilePreview[] = [];

        for (const file of newFiles) {
            if (file.size > MAX_FILE_SIZE) {
                alert(`File "${file.name}" exceeds the maximum size of 100MB.`);
                continue;
            }

            const type = getFileType(file.type);
            let preview: string | null = null;

            if (type === 'image') {
                preview = URL.createObjectURL(file);
            }

            validFiles.push({ file, preview, type });
        }

        setFiles((prev) => [...prev, ...validFiles]);
    };

    const removeFile = useCallback((index: number) => {
        setFiles((prev) => {
            const newFiles = [...prev];
            if (newFiles[index].preview) {
                URL.revokeObjectURL(newFiles[index].preview!);
            }
            newFiles.splice(index, 1);
            return newFiles;
        });
    }, []);

    const totalSize = useMemo(() => {
        return files.reduce((acc, f) => acc + f.file.size, 0);
    }, [files]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (files.length === 0) {
            setError('Please select at least one file to upload.');
            return;
        }

        setIsUploading(true);
        setUploadProgress(0);
        setError(null);

        const uploadFormData = new FormData();
        files.forEach((f, index) => {
            uploadFormData.append(`files[${index}]`, f.file);
        });

        if (formData.title) uploadFormData.append('title', formData.title);
        if (formData.description) uploadFormData.append('description', formData.description);
        if (formData.category_id) uploadFormData.append('category_id', formData.category_id);
        if (formData.alt_text) uploadFormData.append('alt_text', formData.alt_text);
        uploadFormData.append('is_public', formData.is_public ? '1' : '0');

        // Simulate progress for better UX
        const progressInterval = setInterval(() => {
            setUploadProgress((prev) => {
                if (prev >= 90) return prev;
                return prev + 10;
            });
        }, 200);

        router.post('/api/admin/media', uploadFormData, {
            forceFormData: true,
            onSuccess: () => {
                clearInterval(progressInterval);
                setUploadProgress(100);
                // Inertia will automatically handle the redirect from the server
            },
            onError: (errors) => {
                clearInterval(progressInterval);
                setIsUploading(false);
                setUploadProgress(0);

                // Handle validation errors
                const errorMessages = Object.values(errors).flat().join('. ');
                setError(errorMessages || 'An error occurred during upload. Please try again.');
            },
            onFinish: () => {
                clearInterval(progressInterval);
                setIsUploading(false);
            },
        });
    };

    const getFileIcon = (type: string) => {
        switch (type) {
            case 'image':
                return <FileImage className="h-8 w-8 text-blue-500" />;
            case 'video':
                return <FileVideo className="h-8 w-8 text-purple-500" />;
            case 'audio':
                return <Music className="h-8 w-8 text-green-500" />;
            case 'document':
                return <FileText className="h-8 w-8 text-orange-500" />;
            default:
                return <File className="h-8 w-8 text-gray-500" />;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Upload Media" />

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
                </div>

                {/* Error Display */}
                {error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Upload Area */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Upload className="h-5 w-5" />
                                Upload Files
                            </CardTitle>
                            <CardDescription>
                                Drag and drop files or click to browse. Maximum file size: 100MB.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors ${
                                    isDragging
                                        ? 'border-primary bg-primary/5'
                                        : 'border-muted-foreground/25 hover:border-muted-foreground/50'
                                }`}
                            >
                                <input
                                    type="file"
                                    id="file-upload"
                                    multiple
                                    onChange={handleFileSelect}
                                    className="absolute inset-0 cursor-pointer opacity-0"
                                    accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.csv"
                                />
                                <CloudUpload className="mb-4 h-12 w-12 text-muted-foreground" />
                                <p className="mb-2 text-lg font-medium">
                                    Drop files here or click to upload
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Supports images, videos, audio, and documents
                                </p>
                            </div>

                            {/* Selected Files */}
                            {files.length > 0 && (
                                <div className="mt-6">
                                    <div className="mb-4 flex items-center justify-between">
                                        <h3 className="font-medium">
                                            {files.length} file{files.length !== 1 ? 's' : ''} selected ({formatBytes(totalSize)})
                                        </h3>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                files.forEach((f) => {
                                                    if (f.preview) URL.revokeObjectURL(f.preview);
                                                });
                                                setFiles([]);
                                            }}
                                        >
                                            Clear All
                                        </Button>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                        {files.map((filePreview, index) => (
                                            <div
                                                key={index}
                                                className="relative flex items-center gap-3 rounded-lg border bg-muted/50 p-3"
                                            >
                                                <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded bg-background">
                                                    {filePreview.preview ? (
                                                        <img
                                                            src={filePreview.preview}
                                                            alt={filePreview.file.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center">
                                                            {getFileIcon(filePreview.type)}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium">
                                                        {filePreview.file.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {formatBytes(filePreview.file.size)}
                                                    </p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeFile(index)}
                                                    className="flex-shrink-0"
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Upload Progress */}
                            {isUploading && (
                                <div className="mt-6 space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span>Uploading...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <Progress value={uploadProgress} />
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* File Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>File Details</CardTitle>
                            <CardDescription>
                                These settings will be applied to all uploaded files.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title Prefix (Optional)</Label>
                                    <Input
                                        id="title"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="Enter a title prefix..."
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        If provided, files will be named as "Prefix - Original Name"
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="category">Category</Label>
                                    <Select
                                        value={formData.category_id}
                                        onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((category) => (
                                                <SelectItem key={category.id} value={String(category.id)}>
                                                    {category.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description (Optional)</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Enter a description..."
                                    rows={3}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="alt_text">Alt Text (Optional)</Label>
                                <Input
                                    id="alt_text"
                                    value={formData.alt_text}
                                    onChange={(e) => setFormData({ ...formData, alt_text: e.target.value })}
                                    placeholder="Enter alt text for accessibility..."
                                />
                                <p className="text-xs text-muted-foreground">
                                    Primarily used for images to improve accessibility
                                </p>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="is_public"
                                    checked={formData.is_public}
                                    onCheckedChange={(checked) =>
                                        setFormData({ ...formData, is_public: checked as boolean })
                                    }
                                />
                                <Label htmlFor="is_public" className="cursor-pointer">
                                    Make files publicly accessible
                                </Label>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Submit Buttons */}
                    <div className="flex items-center justify-end gap-4">
                        <Button variant="outline" asChild disabled={isUploading}>
                            <Link href="/admin/media">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={files.length === 0 || isUploading}>
                            <Upload className="mr-2 h-4 w-4" />
                            {isUploading ? 'Uploading...' : `Upload ${files.length} File${files.length !== 1 ? 's' : ''}`}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
