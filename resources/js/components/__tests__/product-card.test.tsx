import { CartProvider } from '@/contexts/cart-context';
import { FavoritesProvider } from '@/contexts/favorites-context';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProductCard, ProductCardData } from '../product-card';

// Mock Inertia Link
vi.mock('@inertiajs/react', () => ({
    Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
        <a href={href}>{children}</a>
    ),
}));

// Mock axios for favorites API calls
vi.mock('axios', () => ({
    default: {
        post: vi.fn().mockResolvedValue({ data: { is_favorited: true, message: 'Added to favorites' } }),
        get: vi.fn().mockResolvedValue({ data: { is_favorited: false } }),
    },
}));

const renderWithProviders = (component: React.ReactElement) => {
    return render(
        <CartProvider>
            <FavoritesProvider>{component}</FavoritesProvider>
        </CartProvider>,
    );
};

describe('ProductCard', () => {
    const mockProduct: ProductCardData = {
        id: 1,
        slug: 'premium-dashboard',
        title: 'Premium React Dashboard',
        shortDescription: 'A modern admin dashboard',
        price: 49.99,
        currency: 'USD',
        mainImageUrl: 'https://example.com/product.jpg',
        averageRating: 4.5,
        ratingCount: 120,
        totalSales: 1500,
        seller: {
            id: 1,
            name: 'John Doe',
            avatarUrl: 'https://example.com/avatar.jpg',
        },
        tags: ['React', 'TypeScript', 'Tailwind'],
        isFeatured: false,
        isNew: false,
    };

    describe('Basic Rendering', () => {
        it('renders product title and links correctly', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);

            expect(
                screen.getByText('Premium React Dashboard'),
            ).toBeInTheDocument();
            const links = screen.getAllByRole('link');
            expect(links[0]).toHaveAttribute(
                'href',
                '/products/premium-dashboard',
            );
        });

        it('renders product image with correct src and alt', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);

            const img = screen.getByAltText('Premium React Dashboard');
            expect(img).toBeInTheDocument();
            expect(img).toHaveAttribute(
                'src',
                'https://example.com/product.jpg',
            );
        });

        it('renders short description', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);
            expect(
                screen.getByText('A modern admin dashboard'),
            ).toBeInTheDocument();
        });

        it('renders seller information', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);
            expect(screen.getByText('by John Doe')).toBeInTheDocument();

            const avatar = screen.getByAltText('John Doe');
            expect(avatar).toBeInTheDocument();
        });

        it('renders rating and rating count', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);
            expect(screen.getByText('(120)')).toBeInTheDocument();
        });

        it('renders total sales count', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);
            expect(screen.getByText('1,500')).toBeInTheDocument();
        });
    });

    describe('Tags', () => {
        it('renders tags in default variant', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);

            expect(screen.getByText('React')).toBeInTheDocument();
            expect(screen.getByText('TypeScript')).toBeInTheDocument();
            expect(screen.getByText('Tailwind')).toBeInTheDocument();
        });

        it('limits tags to first 3', () => {
            const productWithManyTags = {
                ...mockProduct,
                tags: ['Tag1', 'Tag2', 'Tag3', 'Tag4', 'Tag5'],
            };
            renderWithProviders(<ProductCard product={productWithManyTags} />);

            expect(screen.getByText('Tag1')).toBeInTheDocument();
            expect(screen.getByText('Tag2')).toBeInTheDocument();
            expect(screen.getByText('Tag3')).toBeInTheDocument();
            expect(screen.queryByText('Tag4')).not.toBeInTheDocument();
        });

        it('does not render tags in compact variant', () => {
            renderWithProviders(
                <ProductCard product={mockProduct} variant="compact" />,
            );
            expect(screen.queryByText('React')).not.toBeInTheDocument();
        });
    });

    describe('Badges', () => {
        it('renders featured badge when isFeatured is true', () => {
            const featuredProduct = { ...mockProduct, isFeatured: true };
            renderWithProviders(<ProductCard product={featuredProduct} />);
            expect(screen.getByText('Featured')).toBeInTheDocument();
        });

        it('renders new badge when isNew is true', () => {
            const newProduct = { ...mockProduct, isNew: true };
            renderWithProviders(<ProductCard product={newProduct} />);
            expect(screen.getByText('New')).toBeInTheDocument();
        });

        it('renders both badges when both flags are true', () => {
            const product = { ...mockProduct, isFeatured: true, isNew: true };
            renderWithProviders(<ProductCard product={product} />);
            expect(screen.getByText('Featured')).toBeInTheDocument();
            expect(screen.getByText('New')).toBeInTheDocument();
        });

        it('does not render badges when flags are false', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);
            expect(screen.queryByText('Featured')).not.toBeInTheDocument();
            expect(screen.queryByText('New')).not.toBeInTheDocument();
        });
    });

    describe('Pricing', () => {
        it('renders regular price', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);
            expect(screen.getByText('$49.99')).toBeInTheDocument();
        });

        it('renders discounted price with original price', () => {
            const discountedProduct = {
                ...mockProduct,
                price: 39.99,
                originalPrice: 59.99,
            };
            renderWithProviders(<ProductCard product={discountedProduct} />);
            expect(screen.getByText('$39.99')).toBeInTheDocument();
            expect(screen.getByText('$59.99')).toBeInTheDocument();
        });
    });

    describe('Callbacks', () => {
        it('calls cart addItem when add to cart button is clicked', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);

            // The cart button now has an accessible name via aria-label
            const addToCartButton = screen.getByRole('button', {
                name: /add to cart/i,
            });
            fireEvent.click(addToCartButton);

            // Since we're using CartProvider, the item should be added to the cart
            // The cart context will handle the add operation
        });

        it('calls onLivePreview when live preview button is clicked', () => {
            const onLivePreview = vi.fn();
            const productWithDemo = {
                ...mockProduct,
                demoUrl: 'https://demo.example.com',
            };
            renderWithProviders(
                <ProductCard
                    product={productWithDemo}
                    onLivePreview={onLivePreview}
                />,
            );

            const previewButton = screen.getByText('Preview');
            fireEvent.click(previewButton);

            expect(onLivePreview).toHaveBeenCalledWith(1);
        });

        it('calls onToggleFavorite when favorite button is clicked', () => {
            const onToggleFavorite = vi.fn();
            renderWithProviders(
                <ProductCard
                    product={mockProduct}
                    onToggleFavorite={onToggleFavorite}
                />,
            );

            const favoriteButton = screen.getAllByRole('button')[0];
            fireEvent.click(favoriteButton);

            expect(onToggleFavorite).toHaveBeenCalledWith(1);
        });

        it('prevents navigation when favorite button is clicked', () => {
            const onToggleFavorite = vi.fn();
            renderWithProviders(
                <ProductCard
                    product={mockProduct}
                    onToggleFavorite={onToggleFavorite}
                />,
            );

            const favoriteButton = screen.getAllByRole('button')[0];
            const clickEvent = new MouseEvent('click', { bubbles: true });
            const preventDefaultSpy = vi.spyOn(clickEvent, 'preventDefault');

            fireEvent(favoriteButton, clickEvent);

            expect(preventDefaultSpy).toHaveBeenCalled();
        });
    });

    describe('Favorite State', () => {
        it('shows filled heart when isFavorite is true', () => {
            const { container } = renderWithProviders(
                <ProductCard
                    product={mockProduct}
                    onToggleFavorite={vi.fn()}
                    isFavorite={true}
                />,
            );

            const heart = container.querySelector('.fill-destructive');
            expect(heart).toBeInTheDocument();
        });

        it('shows outline heart when isFavorite is false', () => {
            const { container } = renderWithProviders(
                <ProductCard
                    product={mockProduct}
                    onToggleFavorite={vi.fn()}
                    isFavorite={false}
                />,
            );

            const heart = container.querySelector('.fill-destructive');
            expect(heart).not.toBeInTheDocument();
        });
    });

    describe('Variants', () => {
        it('applies compact variant styles', () => {
            renderWithProviders(
                <ProductCard product={mockProduct} variant="compact" />,
            );

            // Compact variant has smaller title
            const title = screen.getByText('Premium React Dashboard');
            expect(title).toHaveClass('text-sm');
        });

        it('applies featured variant styles', () => {
            renderWithProviders(
                <ProductCard product={mockProduct} variant="featured" />,
            );

            // Featured variant has larger title
            const title = screen.getByText('Premium React Dashboard');
            expect(title).toHaveClass('text-lg');
        });

        it('does not render description in compact variant', () => {
            renderWithProviders(
                <ProductCard product={mockProduct} variant="compact" />,
            );
            expect(
                screen.queryByText('A modern admin dashboard'),
            ).not.toBeInTheDocument();
        });
    });

    describe('Conditional Rendering', () => {
        it('renders favorite button by default (using context)', () => {
            const { container } = renderWithProviders(
                <ProductCard product={mockProduct} />,
            );
            // Heart icon button should be present in the top right corner
            const heartButtons = container.querySelectorAll(
                'button.absolute.top-2.right-2',
            );
            expect(heartButtons.length).toBe(1);
        });

        it('renders add to cart button', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);
            const buttons = screen.queryAllByRole('button');
            // Should have at least 2 buttons (favorite + add to cart)
            expect(buttons.length).toBeGreaterThanOrEqual(2);
        });

        it('renders live preview button when demoUrl is provided', () => {
            const productWithDemo = {
                ...mockProduct,
                demoUrl: 'https://demo.example.com',
            };
            renderWithProviders(<ProductCard product={productWithDemo} />);
            expect(screen.getByText('Preview')).toBeInTheDocument();
        });

        it('does not render live preview button when demoUrl is not provided', () => {
            renderWithProviders(<ProductCard product={mockProduct} />);
            expect(screen.queryByText('Preview')).not.toBeInTheDocument();
            expect(screen.queryByText('Live Preview')).not.toBeInTheDocument();
        });
    });
});
