import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface CategoryCardData {
    id: number;
    name: string;
    slug: string;
    description?: string;
    icon?: string;
    imageUrl?: string;
    products_count?: number; // Laravel withCount convention
}

interface CategoryCardProps {
    category: CategoryCardData;
    icon?: LucideIcon;
    variant?: 'default' | 'compact' | 'grid';
    className?: string;
}

export function CategoryCard({
    category,
    icon: Icon,
    variant = 'default',
    className,
}: CategoryCardProps) {
    const isCompact = variant === 'compact';
    const isGrid = variant === 'grid';

    return (
        <Link href={`/category/${category.slug}`}>
            <Card
                className={cn(
                    'group h-full overflow-hidden transition-all hover:border-primary hover:shadow-md',
                    className,
                )}
            >
                <CardContent
                    className={cn(
                        'flex items-center p-4',
                        isGrid && 'flex-col text-center',
                        !isGrid && !isCompact && 'gap-4',
                        isCompact && 'gap-3 p-3',
                    )}
                >
                    {/* Icon or Image */}
                    {category.imageUrl ? (
                        <div
                            className={cn(
                                'relative shrink-0 overflow-hidden rounded-lg bg-muted',
                                isCompact && 'h-12 w-12',
                                !isCompact && !isGrid && 'h-16 w-16',
                                isGrid && 'mb-3 h-20 w-20',
                            )}
                        >
                            <img
                                src={category.imageUrl}
                                alt={category.name}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                            />
                        </div>
                    ) : Icon ? (
                        <div
                            className={cn(
                                'flex shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground',
                                isCompact && 'h-12 w-12',
                                !isCompact && !isGrid && 'h-16 w-16',
                                isGrid && 'mb-3 h-20 w-20',
                            )}
                        >
                            <Icon
                                className={cn(
                                    isCompact && 'h-6 w-6',
                                    !isCompact && 'h-8 w-8',
                                )}
                            />
                        </div>
                    ) : null}

                    {/* Content */}
                    <div className={cn('flex-1', isGrid && 'w-full')}>
                        <h3
                            className={cn(
                                'font-semibold text-foreground transition-colors group-hover:text-primary',
                                isCompact ? 'text-sm' : 'text-base',
                            )}
                        >
                            {category.name}
                        </h3>

                        {!isCompact && category.description && (
                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                                {category.description}
                            </p>
                        )}

                        <p
                            className={cn(
                                'mt-1 text-muted-foreground',
                                isCompact ? 'text-xs' : 'text-sm',
                            )}
                        >
                            {(category.products_count ?? 0).toLocaleString()}{' '}
                            product
                            {(category.products_count ?? 0) !== 1 ? 's' : ''}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
