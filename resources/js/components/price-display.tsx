import { cn } from '@/lib/utils';

interface PriceDisplayProps {
    price: number;
    currency?: string;
    originalPrice?: number;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export function PriceDisplay({
    price,
    currency = 'USD',
    originalPrice,
    size = 'md',
    className,
}: PriceDisplayProps) {
    const sizeClasses = {
        sm: 'text-sm',
        md: 'text-lg',
        lg: 'text-2xl',
    };

    const originalPriceSizeClasses = {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
    };

    const formatPrice = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    const hasDiscount = originalPrice && originalPrice > price;
    const discountPercentage = hasDiscount
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0;

    return (
        <div className={cn('flex items-center gap-2', className)}>
            <span
                className={cn('font-bold text-foreground', sizeClasses[size])}
            >
                {formatPrice(price)}
            </span>

            {hasDiscount && (
                <>
                    <span
                        className={cn(
                            'text-muted-foreground line-through',
                            originalPriceSizeClasses[size],
                        )}
                    >
                        {formatPrice(originalPrice)}
                    </span>
                    <span
                        className={cn(
                            'rounded bg-destructive/10 px-1.5 py-0.5 text-xs font-semibold text-destructive',
                            size === 'sm' && 'px-1 py-0 text-[10px]',
                        )}
                    >
                        -{discountPercentage}%
                    </span>
                </>
            )}
        </div>
    );
}
