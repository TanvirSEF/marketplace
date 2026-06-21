import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { router } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Star } from 'lucide-react';
import { useState } from 'react';

interface ReviewSubmitFormProps {
    productId: number;
    userHasPurchased: boolean;
    userHasReviewed: boolean;
    onSuccess?: () => void;
}

export function ReviewSubmitForm({
    productId,
    userHasPurchased,
    userHasReviewed,
    onSuccess,
}: ReviewSubmitFormProps) {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    // If user hasn't purchased or already reviewed, show appropriate message
    if (!userHasPurchased) {
        return (
            <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
                <CardContent className="pt-6">
                    <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                            You must purchase this product before you can leave
                            a review.
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        );
    }

    if (userHasReviewed) {
        return (
            <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                <CardContent className="pt-6">
                    <Alert>
                        <CheckCircle2 className="h-4 w-4" />
                        <AlertDescription>
                            You have already submitted a review for this
                            product. Thank you for your feedback!
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        );
    }

    if (success) {
        return (
            <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                <CardContent className="flex flex-col items-center py-8">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                        <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">
                        Review Submitted!
                    </h3>
                    <p className="mt-2 text-center text-sm text-muted-foreground">
                        Thank you for your feedback. Your review will be visible
                        to other users shortly.
                    </p>
                </CardContent>
            </Card>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (rating === 0) {
            setError('Please select a rating');
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch(`/api/products/${productId}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    rating,
                    title: title.trim() || null,
                    body: body.trim() || null,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to submit review');
            }

            setSuccess(true);

            // Refresh the page after 2 seconds to show the new review
            setTimeout(() => {
                if (onSuccess) {
                    onSuccess();
                } else {
                    router.reload({ only: ['reviews', 'reviewStats'] });
                }
            }, 2000);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'An unexpected error occurred. Please try again.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Write a Review</CardTitle>
                <CardDescription>
                    Share your experience with this product
                </CardDescription>
            </CardHeader>
            <CardContent>
                {error && (
                    <Alert variant="destructive" className="mb-6">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Rating */}
                    <div className="space-y-2">
                        <Label>
                            Rating <span className="text-destructive">*</span>
                        </Label>
                        <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    className="transition-transform hover:scale-110"
                                >
                                    <Star
                                        className={`h-8 w-8 ${
                                            star <= (hoverRating || rating)
                                                ? 'fill-primary text-primary'
                                                : 'text-muted-foreground'
                                        }`}
                                    />
                                </button>
                            ))}
                            {rating > 0 && (
                                <span className="ml-2 text-sm text-muted-foreground">
                                    {rating} {rating === 1 ? 'star' : 'stars'}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Click to rate this product
                        </p>
                    </div>

                    {/* Title */}
                    <div className="space-y-2">
                        <Label htmlFor="review-title">
                            Review Title (Optional)
                        </Label>
                        <Input
                            id="review-title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Sum up your experience in a few words"
                            maxLength={100}
                        />
                        <p className="text-xs text-muted-foreground">
                            {title.length}/100 characters
                        </p>
                    </div>

                    {/* Body */}
                    <div className="space-y-2">
                        <Label htmlFor="review-body">
                            Your Review (Optional)
                        </Label>
                        <Textarea
                            id="review-body"
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            placeholder="Tell us what you think about this product. What did you like or dislike?"
                            rows={6}
                            maxLength={2000}
                        />
                        <p className="text-xs text-muted-foreground">
                            {body.length}/2000 characters
                        </p>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setRating(0);
                                setTitle('');
                                setBody('');
                                setError(null);
                            }}
                            disabled={isSubmitting}
                        >
                            Clear
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting || rating === 0}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit Review'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
