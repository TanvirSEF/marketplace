import { Review, ReviewStats } from '@/types';
import { RatingStars } from './rating-stars';
import { ReviewCard } from './review-card';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';

interface ReviewListProps {
    reviews: Review[];
    stats: ReviewStats;
    onLoadMore?: () => void;
    hasMore?: boolean;
    isLoading?: boolean;
}

export function ReviewList({
    reviews,
    stats,
    onLoadMore,
    hasMore = false,
    isLoading = false,
}: ReviewListProps) {
    const totalReviews = stats.rating_count;

    // Calculate percentage for each rating
    const getRatingPercentage = (count: number): number => {
        if (totalReviews === 0) return 0;
        return (count / totalReviews) * 100;
    };

    return (
        <div className="space-y-6">
            {/* Rating Overview */}
            <Card>
                <CardHeader>
                    <CardTitle>Customer Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Average Rating */}
                        <div className="flex flex-col items-center justify-center space-y-2 border-b pb-6 md:border-r md:border-b-0 md:pb-0">
                            <div className="text-5xl font-bold">
                                {stats.average_rating.toFixed(1)}
                            </div>
                            <RatingStars
                                rating={stats.average_rating}
                                size="lg"
                            />
                            <p className="text-sm text-muted-foreground">
                                Based on {totalReviews} review
                                {totalReviews !== 1 ? 's' : ''}
                            </p>
                        </div>

                        {/* Rating Distribution */}
                        <div className="space-y-2">
                            {[5, 4, 3, 2, 1].map((rating) => {
                                const count =
                                    stats.distribution[
                                        rating as keyof typeof stats.distribution
                                    ];
                                const percentage = getRatingPercentage(count);

                                return (
                                    <div
                                        key={rating}
                                        className="flex items-center gap-2"
                                    >
                                        <span className="w-12 text-sm">
                                            {rating} star
                                            {rating !== 1 ? 's' : ''}
                                        </span>
                                        <Progress
                                            value={percentage}
                                            className="h-2 flex-1"
                                        />
                                        <span className="w-16 text-right text-sm text-muted-foreground">
                                            {count} ({percentage.toFixed(0)}%)
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Reviews List */}
            {reviews.length > 0 ? (
                <div className="space-y-4">
                    {reviews.map((review) => (
                        <ReviewCard key={review.id} review={review} />
                    ))}

                    {/* Load More Button */}
                    {hasMore && (
                        <div className="flex justify-center pt-4">
                            <Button
                                variant="outline"
                                onClick={onLoadMore}
                                disabled={isLoading}
                            >
                                {isLoading ? 'Loading...' : 'Load More Reviews'}
                            </Button>
                        </div>
                    )}
                </div>
            ) : (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            No reviews yet. Be the first to review this product!
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
