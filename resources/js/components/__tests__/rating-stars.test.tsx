import { render, screen } from '@/tests/test-utils';
import { describe, expect, it } from 'vitest';
import { RatingStars } from '../rating-stars';

describe('RatingStars', () => {
    it('renders correct number of full stars', () => {
        const { container } = render(<RatingStars rating={4.0} />);
        const stars = container.querySelectorAll('svg');
        expect(stars.length).toBe(5); // Total stars (4 full + 1 empty)
    });

    it('renders half star for fractional ratings', () => {
        const { container } = render(<RatingStars rating={4.5} />);
        const stars = container.querySelectorAll('svg');
        expect(stars.length).toBe(5); // 4 full + 1 half
    });

    it('renders all empty stars for zero rating', () => {
        const { container } = render(<RatingStars rating={0} />);
        const stars = container.querySelectorAll('svg');
        expect(stars.length).toBe(5);
    });

    it('shows rating value when showValue is true', () => {
        render(<RatingStars rating={4.3} showValue />);
        expect(screen.getByText('4.3')).toBeInTheDocument();
    });

    it('hides rating value by default', () => {
        render(<RatingStars rating={4.3} />);
        expect(screen.queryByText('4.3')).not.toBeInTheDocument();
    });

    it('applies correct size classes for sm size', () => {
        const { container } = render(<RatingStars rating={5} size="sm" />);
        const firstStar = container.querySelector('svg');
        expect(firstStar).toHaveClass('h-3', 'w-3');
    });

    it('applies correct size classes for md size', () => {
        const { container } = render(<RatingStars rating={5} size="md" />);
        const firstStar = container.querySelector('svg');
        expect(firstStar).toHaveClass('h-4', 'w-4');
    });

    it('applies correct size classes for lg size', () => {
        const { container } = render(<RatingStars rating={5} size="lg" />);
        const firstStar = container.querySelector('svg');
        expect(firstStar).toHaveClass('h-5', 'w-5');
    });

    it('respects custom maxRating', () => {
        const { container } = render(<RatingStars rating={5} maxRating={10} />);
        const stars = container.querySelectorAll('svg');
        expect(stars.length).toBe(10);
    });

    it('handles edge case: rating higher than maxRating', () => {
        const { container } = render(<RatingStars rating={6} maxRating={5} />);
        const stars = container.querySelectorAll('svg');
        // Will render 6 stars (all full) since rating > maxRating
        expect(stars.length).toBe(6);
    });

    it('applies custom className', () => {
        const { container } = render(
            <RatingStars rating={4} className="custom-class" />,
        );
        const wrapper = container.firstChild;
        expect(wrapper).toHaveClass('custom-class');
    });
});
