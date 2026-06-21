import { Review, ReviewStats } from '@/types';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ReviewList } from '../review-list';

// Mock useInitials hook
vi.mock('@/hooks/use-initials', () => ({
    useInitials: () => (name: string) => {
        const parts = name.split(' ');
        return parts
            .map((part) => part[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    },
}));

describe('ReviewList', () => {
    const mockReviews: Review[] = [
        {
            id: 1,
            product_id: 1,
            rating: 5,
            title: 'Great Product',
            body: 'Excellent quality!',
            user: {
                id: 1,
                name: 'John Doe',
                avatar_url: 'https://example.com/avatar1.jpg',
            },
            is_verified_purchase: true,
            is_featured: false,
            created_at: '2024-01-15T10:30:00Z',
            updated_at: '2024-01-15T10:30:00Z',
        },
        {
            id: 2,
            product_id: 1,
            rating: 4,
            title: 'Good Product',
            body: 'Works well',
            user: {
                id: 2,
                name: 'Jane Smith',
                avatar_url: 'https://example.com/avatar2.jpg',
            },
            is_verified_purchase: false,
            is_featured: false,
            created_at: '2024-01-14T10:30:00Z',
            updated_at: '2024-01-14T10:30:00Z',
        },
    ];

    const mockStats: ReviewStats = {
        average_rating: 4.5,
        rating_count: 100,
        distribution: {
            1: 2,
            2: 3,
            3: 10,
            4: 30,
            5: 55,
        },
    };

    describe('Rating Overview', () => {
        it('renders Customer Reviews header', () => {
            render(<ReviewList reviews={mockReviews} stats={mockStats} />);
            expect(screen.getByText('Customer Reviews')).toBeInTheDocument();
        });

        it('displays average rating', () => {
            render(<ReviewList reviews={mockReviews} stats={mockStats} />);
            expect(screen.getByText('4.5')).toBeInTheDocument();
        });

        it('displays total review count with correct pluralization', () => {
            render(<ReviewList reviews={mockReviews} stats={mockStats} />);
            expect(
                screen.getByText('Based on 100 reviews'),
            ).toBeInTheDocument();
        });

        it('displays singular "review" when count is 1', () => {
            const singleReviewStats = { ...mockStats, rating_count: 1 };
            render(
                <ReviewList reviews={mockReviews} stats={singleReviewStats} />,
            );
            expect(screen.getByText('Based on 1 review')).toBeInTheDocument();
        });
    });

    describe('Rating Distribution', () => {
        it('renders all rating levels (1-5 stars)', () => {
            render(<ReviewList reviews={mockReviews} stats={mockStats} />);

            expect(screen.getByText('5 stars')).toBeInTheDocument();
            expect(screen.getByText('4 stars')).toBeInTheDocument();
            expect(screen.getByText('3 stars')).toBeInTheDocument();
            expect(screen.getByText('2 stars')).toBeInTheDocument();
            expect(screen.getByText('1 star')).toBeInTheDocument();
        });

        it('displays correct counts for each rating', () => {
            render(<ReviewList reviews={mockReviews} stats={mockStats} />);

            expect(screen.getByText('55 (55%)')).toBeInTheDocument();
            expect(screen.getByText('30 (30%)')).toBeInTheDocument();
            expect(screen.getByText('10 (10%)')).toBeInTheDocument();
            expect(screen.getByText('3 (3%)')).toBeInTheDocument();
            expect(screen.getByText('2 (2%)')).toBeInTheDocument();
        });

        it('handles zero reviews correctly', () => {
            const zeroStats = {
                average_rating: 0,
                rating_count: 0,
                distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
            };
            render(<ReviewList reviews={[]} stats={zeroStats} />);

            expect(screen.getByText('Based on 0 reviews')).toBeInTheDocument();
        });
    });

    describe('Reviews List', () => {
        it('renders all reviews', () => {
            render(<ReviewList reviews={mockReviews} stats={mockStats} />);

            expect(screen.getByText('Great Product')).toBeInTheDocument();
            expect(screen.getByText('Good Product')).toBeInTheDocument();
        });

        it('renders empty state when no reviews', () => {
            render(<ReviewList reviews={[]} stats={mockStats} />);

            expect(
                screen.getByText(
                    'No reviews yet. Be the first to review this product!',
                ),
            ).toBeInTheDocument();
        });
    });

    describe('Load More Button', () => {
        it('shows load more button when hasMore is true', () => {
            render(
                <ReviewList
                    reviews={mockReviews}
                    stats={mockStats}
                    hasMore={true}
                    onLoadMore={vi.fn()}
                />,
            );

            expect(screen.getByText('Load More Reviews')).toBeInTheDocument();
        });

        it('does not show load more button when hasMore is false', () => {
            render(
                <ReviewList
                    reviews={mockReviews}
                    stats={mockStats}
                    hasMore={false}
                />,
            );

            expect(
                screen.queryByText('Load More Reviews'),
            ).not.toBeInTheDocument();
        });

        it('calls onLoadMore when button is clicked', () => {
            const onLoadMore = vi.fn();
            render(
                <ReviewList
                    reviews={mockReviews}
                    stats={mockStats}
                    hasMore={true}
                    onLoadMore={onLoadMore}
                />,
            );

            const button = screen.getByText('Load More Reviews');
            fireEvent.click(button);

            expect(onLoadMore).toHaveBeenCalledOnce();
        });

        it('disables button and shows loading text when isLoading is true', () => {
            render(
                <ReviewList
                    reviews={mockReviews}
                    stats={mockStats}
                    hasMore={true}
                    isLoading={true}
                    onLoadMore={vi.fn()}
                />,
            );

            const button = screen.getByText('Loading...');
            expect(button).toBeDisabled();
        });
    });
});
