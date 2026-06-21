import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { Image as ImageIcon, Link, Upload, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface ImageUploadProps {
    value?: string;
    onChange: (url: string) => void;
    onFileSelect?: (file: File | null) => void;
    previewUrl?: string;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];

export function ImageUpload({
    value = '',
    onChange,
    onFileSelect,
    previewUrl,
    placeholder = 'Enter image URL',
    className,
    disabled = false,
}: ImageUploadProps) {
    const [localPreview, setLocalPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Default to upload tab; only start on URL tab if an external previewUrl is given
    const [activeTab, setActiveTab] = useState<string>(() => {
        return previewUrl ? 'url' : 'upload';
    });

    // Only auto-switch to URL tab on initial load if previewUrl is provided externally
    // Don't override user's tab choice when value changes
    const hasUserSelectedTab = useRef(false);

    useEffect(() => {
        if (!hasUserSelectedTab.current && previewUrl && !localPreview) {
            setActiveTab('url');
        }
    }, [previewUrl, localPreview]);

    // Use external preview URL or local preview or value
    // Show preview if we have any of these, regardless of active tab
    const displayPreview = localPreview || previewUrl || value || null;

    // Cleanup object URL on unmount
    useEffect(() => {
        return () => {
            if (localPreview) {
                URL.revokeObjectURL(localPreview);
            }
        };
    }, [localPreview]);

    const validateFile = useCallback((file: File): string | null => {
        if (!ALLOWED_TYPES.includes(file.type)) {
            return 'Invalid file type. Please upload a JPEG, PNG, GIF, WebP, or SVG image.';
        }
        if (file.size > MAX_FILE_SIZE) {
            return 'File size exceeds 5MB limit.';
        }
        return null;
    }, []);

    const processFile = useCallback((file: File) => {
        const validationError = validateFile(file);
        if (validationError) {
            setError(validationError);
            return;
        }

        setError(null);

        // Create preview
        const objectUrl = URL.createObjectURL(file);
        if (localPreview) {
            URL.revokeObjectURL(localPreview);
        }
        setLocalPreview(objectUrl);

        // Notify parent about file selection
        if (onFileSelect) {
            onFileSelect(file);
        }

        // Clear URL value when file is selected
        onChange('');
    }, [validateFile, localPreview, onFileSelect, onChange]);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    }, [processFile]);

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

        const file = e.dataTransfer.files[0];
        if (file) {
            processFile(file);
        }
    }, [processFile]);

    const handleRemoveImage = useCallback(() => {
        if (localPreview) {
            URL.revokeObjectURL(localPreview);
        }
        setLocalPreview(null);
        onChange('');
        if (onFileSelect) {
            onFileSelect(null);
        }
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [localPreview, onChange, onFileSelect]);

    const handleUrlChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        // Clear file when URL is entered
        if (localPreview) {
            URL.revokeObjectURL(localPreview);
            setLocalPreview(null);
        }
        if (onFileSelect) {
            onFileSelect(null);
        }
        onChange(e.target.value);
    }, [localPreview, onChange, onFileSelect]);

    const handleTabChange = useCallback((tab: string) => {
        hasUserSelectedTab.current = true;
        setActiveTab(tab);
        setError(null);
    }, []);

    return (
        <div className={cn('space-y-3', className)}>
            <Tabs value={activeTab} onValueChange={handleTabChange}>
                <TabsList className="w-full">
                    <TabsTrigger value="upload" className="flex-1">
                        <Upload className="mr-2 h-4 w-4" />
                        Upload File
                    </TabsTrigger>
                    <TabsTrigger value="url" className="flex-1">
                        <Link className="mr-2 h-4 w-4" />
                        Image URL
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="upload">
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={cn(
                            'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
                            isDragging
                                ? 'border-primary bg-primary/5'
                                : 'border-muted-foreground/25 hover:border-muted-foreground/50',
                            disabled && 'opacity-50 cursor-not-allowed'
                        )}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            disabled={disabled}
                            className="absolute inset-0 cursor-pointer opacity-0"
                        />
                        <ImageIcon className="mb-2 h-10 w-10 text-muted-foreground" />
                        <p className="mb-1 text-sm font-medium">
                            Drop image here or click to upload
                        </p>
                        <p className="text-xs text-muted-foreground">
                            PNG, JPG, GIF, WebP, SVG up to 5MB
                        </p>
                    </div>
                </TabsContent>

                <TabsContent value="url">
                    <Input
                        type="url"
                        value={value}
                        onChange={handleUrlChange}
                        placeholder={placeholder}
                        disabled={disabled}
                    />
                    <p className="text-xs text-muted-foreground">
                        Enter a valid image URL (e.g., https://example.com/image.jpg)
                    </p>
                </TabsContent>
            </Tabs>

            {/* Error Message */}
            {error && (
                <p className="text-sm text-destructive">{error}</p>
            )}

            {/* Preview */}
            {displayPreview && (
                <div className="relative inline-block">
                    <div className="relative overflow-hidden rounded-lg border">
                        <img
                            src={displayPreview}
                            alt="Preview"
                            className="h-32 w-full rounded-md object-cover"
                            onError={() => {
                                // Handle image load error for URLs
                                if (activeTab === 'url') {
                                    setError('Failed to load image from URL');
                                }
                            }}
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground shadow-sm hover:bg-destructive/90 transition-colors"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
