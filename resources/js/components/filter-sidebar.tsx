import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { ChevronDown, X } from 'lucide-react';
import { useState } from 'react';
import { RatingStars } from './rating-stars';

export interface FilterOptions {
    categories?: { id: number; name: string }[];
    priceRange?: { min: number; max: number };
    ratings?: number[];
    tags?: string[];
}

export interface ActiveFilters {
    categoryIds: number[];
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    selectedTags: string[];
}

interface FilterSidebarProps {
    options: FilterOptions;
    activeFilters: ActiveFilters;
    onFiltersChange: (filters: ActiveFilters) => void;
    onClearFilters: () => void;
    className?: string;
}

export function FilterSidebar({
    options,
    activeFilters,
    onFiltersChange,
    onClearFilters,
    className,
}: FilterSidebarProps) {
    const [expandedSections, setExpandedSections] = useState<
        Record<string, boolean>
    >({
        categories: true,
        price: true,
        rating: true,
        tags: false,
    });

    const toggleSection = (section: string) => {
        setExpandedSections((prev) => ({
            ...prev,
            [section]: !prev[section],
        }));
    };

    const handleCategoryToggle = (categoryId: number) => {
        const newCategories = activeFilters.categoryIds.includes(categoryId)
            ? activeFilters.categoryIds.filter((id) => id !== categoryId)
            : [...activeFilters.categoryIds, categoryId];

        onFiltersChange({
            ...activeFilters,
            categoryIds: newCategories,
        });
    };

    const handlePriceChange = (type: 'min' | 'max', value: string) => {
        const numValue = value === '' ? undefined : parseFloat(value);
        onFiltersChange({
            ...activeFilters,
            [type === 'min' ? 'minPrice' : 'maxPrice']: numValue,
        });
    };

    const handleRatingChange = (rating: number) => {
        onFiltersChange({
            ...activeFilters,
            minRating: activeFilters.minRating === rating ? undefined : rating,
        });
    };

    const handleTagToggle = (tag: string) => {
        const newTags = activeFilters.selectedTags.includes(tag)
            ? activeFilters.selectedTags.filter((t) => t !== tag)
            : [...activeFilters.selectedTags, tag];

        onFiltersChange({
            ...activeFilters,
            selectedTags: newTags,
        });
    };

    const hasActiveFilters =
        activeFilters.categoryIds.length > 0 ||
        activeFilters.minPrice !== undefined ||
        activeFilters.maxPrice !== undefined ||
        activeFilters.minRating !== undefined ||
        activeFilters.selectedTags.length > 0;

    return (
        <div className={cn('space-y-4', className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Filters</h3>
                {hasActiveFilters && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClearFilters}
                        className="h-auto gap-1 px-2 py-1 text-sm"
                    >
                        <X className="h-3 w-3" />
                        Clear All
                    </Button>
                )}
            </div>

            <Separator />

            {/* Categories */}
            {options.categories && options.categories.length > 0 && (
                <div>
                    <button
                        onClick={() => toggleSection('categories')}
                        className="flex w-full items-center justify-between py-2 text-sm font-medium"
                    >
                        <span>Categories</span>
                        <ChevronDown
                            className={cn(
                                'h-4 w-4 transition-transform',
                                expandedSections.categories && 'rotate-180',
                            )}
                        />
                    </button>

                    {expandedSections.categories && (
                        <div className="mt-2 space-y-2">
                            {options.categories.map((category) => (
                                <div
                                    key={category.id}
                                    className="flex items-center space-x-2"
                                >
                                    <Checkbox
                                        id={`category-${category.id}`}
                                        checked={activeFilters.categoryIds.includes(
                                            category.id,
                                        )}
                                        onCheckedChange={() =>
                                            handleCategoryToggle(category.id)
                                        }
                                    />
                                    <Label
                                        htmlFor={`category-${category.id}`}
                                        className="cursor-pointer text-sm font-normal"
                                    >
                                        {category.name}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    )}

                    <Separator className="mt-4" />
                </div>
            )}

            {/* Price Range */}
            {options.priceRange && (
                <div>
                    <button
                        onClick={() => toggleSection('price')}
                        className="flex w-full items-center justify-between py-2 text-sm font-medium"
                    >
                        <span>Price Range</span>
                        <ChevronDown
                            className={cn(
                                'h-4 w-4 transition-transform',
                                expandedSections.price && 'rotate-180',
                            )}
                        />
                    </button>

                    {expandedSections.price && (
                        <div className="mt-2 space-y-3">
                            <div>
                                <Label htmlFor="min-price" className="text-xs">
                                    Min Price
                                </Label>
                                <Input
                                    id="min-price"
                                    type="number"
                                    placeholder={`$${options.priceRange.min}`}
                                    value={activeFilters.minPrice ?? ''}
                                    onChange={(e) =>
                                        handlePriceChange('min', e.target.value)
                                    }
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="max-price" className="text-xs">
                                    Max Price
                                </Label>
                                <Input
                                    id="max-price"
                                    type="number"
                                    placeholder={`$${options.priceRange.max}`}
                                    value={activeFilters.maxPrice ?? ''}
                                    onChange={(e) =>
                                        handlePriceChange('max', e.target.value)
                                    }
                                    className="mt-1"
                                />
                            </div>
                        </div>
                    )}

                    <Separator className="mt-4" />
                </div>
            )}

            {/* Rating */}
            {options.ratings && options.ratings.length > 0 && (
                <div>
                    <button
                        onClick={() => toggleSection('rating')}
                        className="flex w-full items-center justify-between py-2 text-sm font-medium"
                    >
                        <span>Rating</span>
                        <ChevronDown
                            className={cn(
                                'h-4 w-4 transition-transform',
                                expandedSections.rating && 'rotate-180',
                            )}
                        />
                    </button>

                    {expandedSections.rating && (
                        <div className="mt-2 space-y-2">
                            {options.ratings.map((rating) => (
                                <div
                                    key={rating}
                                    className="flex items-center space-x-2"
                                >
                                    <Checkbox
                                        id={`rating-${rating}`}
                                        checked={
                                            activeFilters.minRating === rating
                                        }
                                        onCheckedChange={() =>
                                            handleRatingChange(rating)
                                        }
                                    />
                                    <Label
                                        htmlFor={`rating-${rating}`}
                                        className="flex cursor-pointer items-center gap-1 text-sm font-normal"
                                    >
                                        <RatingStars
                                            rating={rating}
                                            size="sm"
                                        />
                                        <span className="text-muted-foreground">
                                            & up
                                        </span>
                                    </Label>
                                </div>
                            ))}
                        </div>
                    )}

                    <Separator className="mt-4" />
                </div>
            )}

            {/* Tags */}
            {options.tags && options.tags.length > 0 && (
                <div>
                    <button
                        onClick={() => toggleSection('tags')}
                        className="flex w-full items-center justify-between py-2 text-sm font-medium"
                    >
                        <span>Tags</span>
                        <ChevronDown
                            className={cn(
                                'h-4 w-4 transition-transform',
                                expandedSections.tags && 'rotate-180',
                            )}
                        />
                    </button>

                    {expandedSections.tags && (
                        <div className="mt-2 space-y-2">
                            {options.tags.map((tag) => (
                                <div
                                    key={tag}
                                    className="flex items-center space-x-2"
                                >
                                    <Checkbox
                                        id={`tag-${tag}`}
                                        checked={activeFilters.selectedTags.includes(
                                            tag,
                                        )}
                                        onCheckedChange={() =>
                                            handleTagToggle(tag)
                                        }
                                    />
                                    <Label
                                        htmlFor={`tag-${tag}`}
                                        className="cursor-pointer text-sm font-normal"
                                    >
                                        {tag}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
