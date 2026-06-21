import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
    ChevronLeft,
    ChevronRight,
    Images,
    Monitor,
    X,
    ZoomIn,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface ProductGalleryProps {
    mainImage: string;
    galleryImages?: string[];
    productTitle: string;
    livePreviewUrl?: string;
    className?: string;
}

export function ProductGallery({
    mainImage,
    galleryImages: rawGalleryImages = [],
    productTitle,
    livePreviewUrl,
    className,
}: ProductGalleryProps) {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);

    const galleryImages = rawGalleryImages ?? [];
    const allImages = [mainImage, ...galleryImages];

    const handlePrevious = useCallback(() => {
        setSelectedIndex((prev) =>
            prev === 0 ? allImages.length - 1 : prev - 1,
        );
    }, [allImages.length]);

    const handleNext = useCallback(() => {
        setSelectedIndex((prev) =>
            prev === allImages.length - 1 ? 0 : prev + 1,
        );
    }, [allImages.length]);

    useEffect(() => {
        if (!isLightboxOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') {
                handlePrevious();
            } else if (e.key === 'ArrowRight') {
                handleNext();
            } else if (e.key === 'Escape') {
                setIsLightboxOpen(false);
            }
        };

        if (typeof window !== 'undefined') {
            window.addEventListener('keydown', handleKeyDown);
            return () => {
                window.removeEventListener('keydown', handleKeyDown);
            };
        }
    }, [isLightboxOpen, handlePrevious, handleNext]);

    return (
        <>
            <div className={cn('space-y-4', className)}>
                {/* Main Image */}
                <div className="group relative aspect-video overflow-hidden rounded-lg border bg-card">
                    <img
                        src={allImages[selectedIndex]}
                        alt={`${productTitle} - Image ${selectedIndex + 1}`}
                        className="h-full w-full object-cover"
                    />

                    <Button
                        size="icon"
                        variant="secondary"
                        className="absolute top-4 right-4 opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => setIsLightboxOpen(true)}
                    >
                        <ZoomIn className="h-4 w-4" />
                        <span className="sr-only">View fullscreen</span>
                    </Button>

                    {allImages.length > 1 && (
                        <>
                            <Button
                                size="icon"
                                variant="secondary"
                                className="absolute top-1/2 left-4 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100"
                                onClick={handlePrevious}
                            >
                                <ChevronLeft className="h-5 w-5" />
                                <span className="sr-only">Previous image</span>
                            </Button>
                            <Button
                                size="icon"
                                variant="secondary"
                                className="absolute top-1/2 right-4 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100"
                                onClick={handleNext}
                            >
                                <ChevronRight className="h-5 w-5" />
                                <span className="sr-only">Next image</span>
                            </Button>

                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-background/90 px-3 py-1 text-sm font-medium backdrop-blur-sm">
                                {selectedIndex + 1} / {allImages.length}
                            </div>
                        </>
                    )}
                </div>

                {/* Action Buttons - Live Preview & Screenshots */}
                <div className="flex items-center justify-center gap-3">
                    {livePreviewUrl && (
                        <Button
                            variant="default"
                            size="lg"
                            className="gap-2"
                            onClick={() =>
                                window.open(livePreviewUrl, '_blank')
                            }
                        >
                            <Monitor className="h-4 w-4" />
                            Live Preview
                        </Button>
                    )}
                    <Button
                        variant="secondary"
                        size="lg"
                        className="gap-2"
                        onClick={() => setIsLightboxOpen(true)}
                    >
                        <Images className="h-4 w-4" />
                        Screenshots
                    </Button>
                </div>
            </div>

            <Dialog open={isLightboxOpen} onOpenChange={setIsLightboxOpen}>
                <DialogContent className="max-w-7xl p-0">
                    <div className="relative">
                        <DialogClose asChild>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="absolute top-4 right-4 z-10 rounded-full bg-background/90 backdrop-blur-sm"
                            >
                                <X className="h-5 w-5" />
                                <span className="sr-only">Close</span>
                            </Button>
                        </DialogClose>

                        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-background">
                            <img
                                src={allImages[selectedIndex]}
                                alt={`${productTitle} - Image ${selectedIndex + 1}`}
                                className="h-full w-full object-contain"
                            />

                            {allImages.length > 1 && (
                                <>
                                    <Button
                                        size="icon"
                                        variant="secondary"
                                        className="absolute top-1/2 left-4 -translate-y-1/2"
                                        onClick={handlePrevious}
                                    >
                                        <ChevronLeft className="h-6 w-6" />
                                        <span className="sr-only">
                                            Previous image
                                        </span>
                                    </Button>
                                    <Button
                                        size="icon"
                                        variant="secondary"
                                        className="absolute top-1/2 right-4 -translate-y-1/2"
                                        onClick={handleNext}
                                    >
                                        <ChevronRight className="h-6 w-6" />
                                        <span className="sr-only">
                                            Next image
                                        </span>
                                    </Button>

                                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-background/90 px-4 py-2 text-sm font-medium backdrop-blur-sm">
                                        {selectedIndex + 1} / {allImages.length}
                                    </div>
                                </>
                            )}
                        </div>

                        {allImages.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto p-4">
                                {allImages.map((image, index) => (
                                    <button
                                        key={index}
                                        className={cn(
                                            'h-16 w-24 shrink-0 overflow-hidden rounded border-2 transition-all',
                                            selectedIndex === index
                                                ? 'border-primary ring-2 ring-primary/20'
                                                : 'border-transparent hover:border-primary/50',
                                        )}
                                        onClick={() => setSelectedIndex(index)}
                                    >
                                        <img
                                            src={image}
                                            alt={`${productTitle} - Thumbnail ${index + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
