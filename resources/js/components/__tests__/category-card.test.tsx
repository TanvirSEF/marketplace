import { render, screen } from '@testing-library/react';
import { Code2 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { CategoryCard, CategoryCardData } from '../category-card';

// Mock Inertia Link
vi.mock('@inertiajs/react', () => ({
    Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
        <a href={href}>{children}</a>
    ),
}));

describe('CategoryCard', () => {
    const mockCategory: CategoryCardData = {
        id: 1,
        name: 'WordPress',
        slug: 'wordpress',
        description: 'Themes and plugins for WordPress',
        products_count: 1234,
    };

    describe('Rendering', () => {
        it('renders category name and link', () => {
            render(<CategoryCard category={mockCategory} />);

            expect(screen.getByText('WordPress')).toBeInTheDocument();
            const link = screen.getByRole('link');
            expect(link).toHaveAttribute('href', '/category/wordpress');
        });

        it('renders product count with correct pluralization', () => {
            render(<CategoryCard category={mockCategory} />);
            expect(screen.getByText('1,234 products')).toBeInTheDocument();
        });

        it('renders singular "product" when count is 1', () => {
            const singleProduct = { ...mockCategory, products_count: 1 };
            render(<CategoryCard category={singleProduct} />);
            expect(screen.getByText('1 product')).toBeInTheDocument();
        });

        it('renders description in default variant', () => {
            render(<CategoryCard category={mockCategory} />);
            expect(
                screen.getByText('Themes and plugins for WordPress'),
            ).toBeInTheDocument();
        });

        it('does not render description in compact variant', () => {
            render(<CategoryCard category={mockCategory} variant="compact" />);
            expect(
                screen.queryByText('Themes and plugins for WordPress'),
            ).not.toBeInTheDocument();
        });
    });

    describe('Icon Display', () => {
        it('renders icon when provided', () => {
            const { container } = render(
                <CategoryCard category={mockCategory} icon={Code2} />,
            );
            const icon = container.querySelector('svg');
            expect(icon).toBeInTheDocument();
        });

        it('renders image when imageUrl is provided', () => {
            const categoryWithImage = {
                ...mockCategory,
                imageUrl: 'https://example.com/image.jpg',
            };
            render(<CategoryCard category={categoryWithImage} />);

            const img = screen.getByAltText('WordPress');
            expect(img).toBeInTheDocument();
            expect(img).toHaveAttribute('src', 'https://example.com/image.jpg');
        });

        it('prioritizes imageUrl over icon', () => {
            const categoryWithImage = {
                ...mockCategory,
                imageUrl: 'https://example.com/image.jpg',
            };
            const { container } = render(
                <CategoryCard category={categoryWithImage} icon={Code2} />,
            );

            const img = screen.getByAltText('WordPress');
            expect(img).toBeInTheDocument();

            // Icon should not be rendered
            const icon = container.querySelector('svg');
            expect(icon).not.toBeInTheDocument();
        });
    });

    describe('Variants', () => {
        it('applies default variant styles', () => {
            const { container } = render(
                <CategoryCard category={mockCategory} />,
            );
            const content = container.querySelector('.flex.items-center');
            expect(content).toBeInTheDocument();
        });

        it('applies compact variant styles', () => {
            render(<CategoryCard category={mockCategory} variant="compact" />);
            expect(screen.getByText('WordPress')).toHaveClass('text-sm');
        });

        it('applies grid variant styles with centered text', () => {
            const { container } = render(
                <CategoryCard category={mockCategory} variant="grid" />,
            );
            const content = container.querySelector('.flex-col.text-center');
            expect(content).toBeInTheDocument();
        });
    });

    describe('Product Count Aliases', () => {
        it('uses products_count if product_count is not available', () => {
            const category = {
                id: 1,
                name: 'PHP Scripts',
                slug: 'php-scripts',
                products_count: 567,
            };
            render(<CategoryCard category={category} />);
            expect(screen.getByText('567 products')).toBeInTheDocument();
        });

        it('handles zero product count', () => {
            const category = { ...mockCategory, products_count: 0 };
            render(<CategoryCard category={category} />);
            expect(screen.getByText('0 products')).toBeInTheDocument();
        });
    });

    describe('Custom Styling', () => {
        it('applies custom className', () => {
            const { container } = render(
                <CategoryCard
                    category={mockCategory}
                    className="custom-class"
                />,
            );
            const card = container.querySelector('.custom-class');
            expect(card).toBeInTheDocument();
        });
    });
});
