import { render, screen } from '@/tests/test-utils';
import { describe, expect, it } from 'vitest';
import { PriceDisplay } from '../price-display';

describe('PriceDisplay', () => {
    describe('Basic Price Display', () => {
        it('renders price with default USD currency', () => {
            render(<PriceDisplay price={49.99} />);
            expect(screen.getByText('$49.99')).toBeInTheDocument();
        });

        it('renders price with custom currency', () => {
            render(<PriceDisplay price={49.99} currency="EUR" />);
            expect(screen.getByText('€49.99')).toBeInTheDocument();
        });

        it('formats price with decimals when needed', () => {
            render(<PriceDisplay price={49.5} />);
            expect(screen.getByText('$49.5')).toBeInTheDocument();
        });

        it('formats large numbers with separators', () => {
            render(<PriceDisplay price={1999.99} />);
            expect(screen.getByText('$1,999.99')).toBeInTheDocument();
        });
    });

    describe('Discount Display', () => {
        it('shows original price when discounted', () => {
            render(<PriceDisplay price={39.99} originalPrice={59.99} />);
            expect(screen.getByText('$39.99')).toBeInTheDocument();
            expect(screen.getByText('$59.99')).toBeInTheDocument();
        });

        it('calculates and displays discount percentage', () => {
            render(<PriceDisplay price={50} originalPrice={100} />);
            expect(screen.getByText('-50%')).toBeInTheDocument();
        });

        it('does not show discount when originalPrice equals price', () => {
            render(<PriceDisplay price={50} originalPrice={50} />);
            expect(screen.queryByText('-0%')).not.toBeInTheDocument();
        });

        it('does not show discount when originalPrice is less than price', () => {
            render(<PriceDisplay price={60} originalPrice={50} />);
            expect(screen.queryByText('%')).not.toBeInTheDocument();
        });

        it('rounds discount percentage correctly', () => {
            render(<PriceDisplay price={33.33} originalPrice={50} />);
            expect(screen.getByText('-33%')).toBeInTheDocument();
        });
    });

    describe('Size Variants', () => {
        it('applies small size classes', () => {
            render(<PriceDisplay price={49} size="sm" />);
            const priceElement = screen.getByText('$49');
            expect(priceElement).toHaveClass('text-sm');
        });

        it('applies medium size classes (default)', () => {
            render(<PriceDisplay price={49} size="md" />);
            const priceElement = screen.getByText('$49');
            expect(priceElement).toHaveClass('text-lg');
        });

        it('applies large size classes', () => {
            render(<PriceDisplay price={49} size="lg" />);
            const priceElement = screen.getByText('$49');
            expect(priceElement).toHaveClass('text-2xl');
        });
    });

    describe('Styling', () => {
        it('applies custom className', () => {
            const { container } = render(
                <PriceDisplay price={49} className="custom-class" />,
            );
            const wrapper = container.firstChild;
            expect(wrapper).toHaveClass('custom-class');
        });

        it('applies line-through to original price', () => {
            render(<PriceDisplay price={39} originalPrice={59} />);
            const originalPrice = screen.getByText('$59');
            expect(originalPrice).toHaveClass('line-through');
        });
    });
});
