import { CartProvider } from '@/contexts/cart-context';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MarketplaceHeader } from '../marketplace-header';

// Mock Inertia Link
vi.mock('@inertiajs/react', () => ({
    Link: ({
        href,
        children,
        className,
    }: {
        href: string;
        children: React.ReactNode;
        className?: string;
    }) => (
        <a href={href} className={className}>
            {children}
        </a>
    ),
}));

// Mock AppLogo
vi.mock('../app-logo', () => ({
    default: () => <div>App Logo</div>,
}));

// Mock SearchBar
vi.mock('../search-bar', () => ({
    SearchBar: ({ placeholder }: { placeholder?: string }) => (
        <input type="text" placeholder={placeholder} />
    ),
}));

const renderWithProviders = (component: React.ReactElement) => {
    return render(<CartProvider>{component}</CartProvider>);
};

describe('MarketplaceHeader', () => {
    describe('Top Bar', () => {
        it('renders Become a Seller link', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(screen.getByText('Become a Seller')).toBeInTheDocument();
        });

        it('renders Help & Support link', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(screen.getByText('Help & Support')).toBeInTheDocument();
        });

        it('renders About Us link', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(screen.getByText('About Us')).toBeInTheDocument();
        });

        it('renders Blog link', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(screen.getByText('Blog')).toBeInTheDocument();
        });
    });

    describe('Logo', () => {
        it('renders app logo', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(screen.getAllByText('App Logo')[0]).toBeInTheDocument();
        });
    });

    describe('Navigation', () => {
        it('renders Categories navigation trigger', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(screen.getByText('Categories')).toBeInTheDocument();
        });

        it('renders Our Products navigation trigger', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(screen.getByText('Our Products')).toBeInTheDocument();
        });
    });

    describe('Search Bar', () => {
        it('renders search bar with placeholder', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(
                screen.getAllByPlaceholderText('Search for products...')[0],
            ).toBeInTheDocument();
        });
    });

    describe('Action Buttons', () => {
        it('renders Start Selling button', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(screen.getAllByText('Start Selling')[0]).toBeInTheDocument();
        });

        it('renders shopping cart icon', () => {
            const { container } = renderWithProviders(<MarketplaceHeader />);
            const cartIcons = container.querySelectorAll(
                'svg.lucide-shopping-cart',
            );
            expect(cartIcons.length).toBeGreaterThan(0);
        });

        it('displays cart item count', () => {
            renderWithProviders(<MarketplaceHeader />);
            // When cart is empty, the count badge is not displayed
            expect(screen.queryByText('0')).not.toBeInTheDocument();
        });

        it('renders Sign In button in mobile menu', () => {
            renderWithProviders(<MarketplaceHeader />);
            expect(screen.getByText('Sign In')).toBeInTheDocument();
        });
    });

    describe('Mobile Menu', () => {
        it('renders mobile menu trigger button', () => {
            const { container } = renderWithProviders(<MarketplaceHeader />);
            const menuButtons = container.querySelectorAll('svg.lucide-menu');
            expect(menuButtons.length).toBeGreaterThan(0);
        });
    });

    describe('Structure', () => {
        it('renders sticky header', () => {
            const { container } = renderWithProviders(<MarketplaceHeader />);
            const header = container.querySelector('header');
            expect(header).toHaveClass('sticky');
            expect(header).toHaveClass('top-0');
        });

        it('applies z-index for stacking', () => {
            const { container } = renderWithProviders(<MarketplaceHeader />);
            const header = container.querySelector('header');
            expect(header).toHaveClass('z-50');
        });
    });
});
