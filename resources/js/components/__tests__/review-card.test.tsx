import { Review } from '@/types';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ReviewCard } from '../review-card';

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

describe('ReviewCard', () => {
    const mockReview: Review = {
        id: 1,
        product_id: 1,
        rating: 5,
        title: 'Excellent Product!',
        body: 'This is a great product. Highly recommended!',
        user: {
            id: 1,
            name: 'John Doe',
            avatar_url: 'https://example.com/avatar.jpg',
        },
        is_verified_purchase: true,
        is_featured: false,
        created_at: '2024-01-15T10:30:00Z',
        updated_at: '2024-01-15T10:30:00Z',
    };

    describe('Basic Rendering', () => {
        it('renders user name', () => {
            render(<ReviewCard review={mockReview} />);
            expect(screen.getByText('John Doe')).toBeInTheDocument();
        });

        it('renders review title', () => {
            render(<ReviewCard review={mockReview} />);
            expect(screen.getByText('Excellent Product!')).toBeInTheDocument();
        });

        it('renders review body', () => {
            render(<ReviewCard review={mockReview} />);
            expect(
                screen.getByText(
                    'This is a great product. Highly recommended!',
                ),
            ).toBeInTheDocument();
        });

        it('renders rating stars', () => {
            const { container } = render(<ReviewCard review={mockReview} />);
            const stars = container.querySelectorAll('svg');
            expect(stars.length).toBeGreaterThan(0);
        });

        it('renders user avatar with fallback initials', () => {
            render(<ReviewCard review={mockReview} />);
            const avatar = screen.getByText('JD');
            expect(avatar).toBeInTheDocument();
        });
    });

    describe('Verified Purchase Badge', () => {
        it('shows verified purchase badge when is_verified_purchase is true', () => {
            render(<ReviewCard review={mockReview} />);
            expect(screen.getByText('Verified Purchase')).toBeInTheDocument();
        });

        it('does not show verified purchase badge when is_verified_purchase is false', () => {
            const unverifiedReview = {
                ...mockReview,
                is_verified_purchase: false,
            };
            render(<ReviewCard review={unverifiedReview} />);
            expect(
                screen.queryByText('Verified Purchase'),
            ).not.toBeInTheDocument();
        });
    });

    describe('Featured Badge', () => {
        it('shows featured badge when is_featured is true', () => {
            const featuredReview = { ...mockReview, is_featured: true };
            render(<ReviewCard review={featuredReview} />);
            expect(screen.getByText('Featured')).toBeInTheDocument();
        });

        it('does not show featured badge when is_featured is false', () => {
            render(<ReviewCard review={mockReview} />);
            expect(screen.queryByText('Featured')).not.toBeInTheDocument();
        });
    });

    describe('Optional Fields', () => {
        it('does not render title when title is null', () => {
            const reviewWithoutTitle = { ...mockReview, title: null };
            render(<ReviewCard review={reviewWithoutTitle} />);
            expect(
                screen.queryByText('Excellent Product!'),
            ).not.toBeInTheDocument();
        });

        it('does not render body when body is null', () => {
            const reviewWithoutBody = { ...mockReview, body: null };
            render(<ReviewCard review={reviewWithoutBody} />);
            expect(
                screen.queryByText(
                    'This is a great product. Highly recommended!',
                ),
            ).not.toBeInTheDocument();
        });
    });

    describe('Variants', () => {
        it('applies default variant styles', () => {
            const { container } = render(<ReviewCard review={mockReview} />);
            const content = container.querySelector('.p-6');
            expect(content).toBeInTheDocument();
        });

        it('applies compact variant styles', () => {
            const { container } = render(
                <ReviewCard review={mockReview} variant="compact" />,
            );
            const content = container.querySelector('.p-4');
            expect(content).toBeInTheDocument();
        });

        it('shows line clamp in compact variant', () => {
            const { container } = render(
                <ReviewCard review={mockReview} variant="compact" />,
            );
            const body = container.querySelector('.line-clamp-2');
            expect(body).toBeInTheDocument();
        });
    });

    describe('Time Formatting', () => {
        it('renders relative time', () => {
            render(<ReviewCard review={mockReview} />);
            const timeText = screen.getByText(/ago|just now/);
            expect(timeText).toBeInTheDocument();
        });
    });
});
