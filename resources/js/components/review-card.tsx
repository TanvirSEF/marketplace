import { useInitials } from '@/hooks/use-initials';
import { Review } from '@/types';
import { ShieldCheck } from 'lucide-react';
import { RatingStars } from './rating-stars';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';

interface ReviewCardProps {
    review: Review;
    variant?: 'default' | 'compact';
}

function formatTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);

    if (diffInSeconds < 60) return 'just now';
    if (diffInMinutes < 60)
        return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    if (diffInHours < 24)
        return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInDays < 30)
        return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    if (diffInMonths < 12)
        return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`;
    return `${diffInYears} year${diffInYears > 1 ? 's' : ''} ago`;
}

export function ReviewCard({ review, variant = 'default' }: ReviewCardProps) {
    const isCompact = variant === 'compact';
    const getInitials = useInitials();
    const userInitials = getInitials(review.user.name);

    return (
        <Card className={isCompact ? 'border-0 shadow-none' : ''}>
            <CardContent className={isCompact ? 'p-4' : 'p-6'}>
                <div className="flex gap-4">
                    {/* User Avatar */}
                    <Avatar className={isCompact ? 'h-10 w-10' : 'h-12 w-12'}>
                        <AvatarImage
                            src={review.user.avatar_url}
                            alt={review.user.name}
                        />
                        <AvatarFallback>{userInitials}</AvatarFallback>
                    </Avatar>

                    {/* Review Content */}
                    <div className="flex-1 space-y-2">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <h4
                                        className={`font-semibold ${isCompact ? 'text-sm' : 'text-base'}`}
                                    >
                                        {review.user.name}
                                    </h4>
                                    {review.is_verified_purchase && (
                                        <Badge
                                            variant="secondary"
                                            className="gap-1 text-xs"
                                        >
                                            <ShieldCheck className="h-3 w-3" />
                                            Verified Purchase
                                        </Badge>
                                    )}
                                    {review.is_featured && (
                                        <Badge
                                            variant="default"
                                            className="text-xs"
                                        >
                                            Featured
                                        </Badge>
                                    )}
                                </div>
                                <p
                                    className={`text-muted-foreground ${isCompact ? 'text-xs' : 'text-sm'}`}
                                >
                                    {formatTimeAgo(review.created_at)}
                                </p>
                            </div>
                            <RatingStars
                                rating={review.rating}
                                size={isCompact ? 'sm' : 'md'}
                            />
                        </div>

                        {/* Review Title */}
                        {review.title && (
                            <h5
                                className={`font-medium ${isCompact ? 'text-sm' : 'text-base'}`}
                            >
                                {review.title}
                            </h5>
                        )}

                        {/* Review Body */}
                        {review.body && (
                            <p
                                className={`text-muted-foreground ${isCompact ? 'text-xs' : 'text-sm'} ${isCompact ? 'line-clamp-2' : ''}`}
                            >
                                {review.body}
                            </p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
