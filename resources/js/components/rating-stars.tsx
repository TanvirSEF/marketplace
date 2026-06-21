import { cn } from '@/lib/utils';
import { Star, StarHalf } from 'lucide-react';

interface RatingStarsProps {
    rating: number;
    maxRating?: number;
    size?: 'sm' | 'md' | 'lg';
    showValue?: boolean;
    className?: string;
}

export function RatingStars({
    rating,
    maxRating = 5,
    size = 'md',
    showValue = false,
    className,
}: RatingStarsProps) {
    const sizeClasses = {
        sm: 'h-3 w-3',
        md: 'h-4 w-4',
        lg: 'h-5 w-5',
    };

    const textSizeClasses = {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
    };

    const renderStars = () => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        // Full stars
        for (let i = 0; i < fullStars; i++) {
            stars.push(
                <Star
                    key={`full-${i}`}
                    className={cn(
                        sizeClasses[size],
                        'fill-primary text-primary',
                    )}
                />,
            );
        }

        // Half star
        if (hasHalfStar && fullStars < maxRating) {
            stars.push(
                <StarHalf
                    key="half"
                    className={cn(
                        sizeClasses[size],
                        'fill-primary text-primary',
                    )}
                />,
            );
        }

        // Empty stars
        const emptyStars = maxRating - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            stars.push(
                <Star
                    key={`empty-${i}`}
                    className={cn(
                        sizeClasses[size],
                        'text-muted-foreground/40',
                    )}
                />,
            );
        }

        return stars;
    };

    return (
        <div className={cn('flex items-center gap-1', className)}>
            <div className="flex items-center gap-0.5">{renderStars()}</div>
            {showValue && (
                <span
                    className={cn(
                        'font-medium text-muted-foreground',
                        textSizeClasses[size],
                    )}
                >
                    {rating.toFixed(1)}
                </span>
            )}
        </div>
    );
}
