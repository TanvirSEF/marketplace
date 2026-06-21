import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MarketplaceFooter } from '../marketplace-footer';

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

// Mock AppLogoIcon
vi.mock('../app-logo-icon', () => ({
    default: ({ className }: { className?: string }) => (
        <div className={className}>Logo Icon</div>
    ),
}));

describe('MarketplaceFooter', () => {
    describe('Stats Section', () => {
        it('displays items sold statistic', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('78,304,239')).toBeInTheDocument();
            expect(screen.getByText('Items sold')).toBeInTheDocument();
        });

        it('displays community earnings statistic', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('$1,238,770,133')).toBeInTheDocument();
            expect(screen.getByText('Community earnings')).toBeInTheDocument();
        });

        it('displays products count statistic', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('15,000+')).toBeInTheDocument();
            expect(screen.getByText('Products')).toBeInTheDocument();
        });

        it('displays creators count statistic', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('8,500+')).toBeInTheDocument();
            expect(screen.getByText('Creators')).toBeInTheDocument();
        });
    });

    describe('Brand Section', () => {
        it('renders Dev Market branding', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('Dev Market')).toBeInTheDocument();
        });

        it('renders brand description', () => {
            render(<MarketplaceFooter />);
            expect(
                screen.getByText(
                    /The world's largest marketplace for code scripts/i,
                ),
            ).toBeInTheDocument();
        });

        it('renders social media links', () => {
            const { container } = render(<MarketplaceFooter />);
            const socialLinks = container.querySelectorAll(
                'a[target="_blank"][rel="noopener noreferrer"]',
            );
            expect(socialLinks.length).toBe(5); // Facebook, Twitter, Instagram, Youtube, Linkedin
        });
    });

    describe('Footer Links', () => {
        it('renders Marketplace section heading', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('Marketplace')).toBeInTheDocument();
        });

        it('renders Help section heading', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('Help')).toBeInTheDocument();
        });

        it('renders Community section heading', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('Community')).toBeInTheDocument();
        });

        it('renders About section heading', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('About')).toBeInTheDocument();
        });

        it('renders marketplace links', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('All Products')).toBeInTheDocument();
            expect(screen.getByText('Categories')).toBeInTheDocument();
            expect(screen.getByText('Popular Items')).toBeInTheDocument();
        });

        it('renders help links', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('Help Center')).toBeInTheDocument();
            expect(screen.getByText('Documentation')).toBeInTheDocument();
            expect(screen.getByText('Contact Support')).toBeInTheDocument();
        });

        it('renders community links', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('Forum')).toBeInTheDocument();
            expect(screen.getByText('Blog')).toBeInTheDocument();
            expect(
                screen.getByText('Community Guidelines'),
            ).toBeInTheDocument();
        });

        it('renders about links', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText('About DevMarket')).toBeInTheDocument();
            expect(screen.getByText('Press & Media')).toBeInTheDocument();
            expect(screen.getByText('Terms of Service')).toBeInTheDocument();
        });
    });

    describe('Copyright Section', () => {
        it('renders copyright notice', () => {
            render(<MarketplaceFooter />);
            expect(screen.getByText(/© 2026/i)).toBeInTheDocument();
        });

        it('renders all rights reserved text', () => {
            render(<MarketplaceFooter />);
            expect(
                screen.getByText(/All rights reserved/i),
            ).toBeInTheDocument();
        });
    });

    describe('Structure', () => {
        it('renders footer with dark background', () => {
            const { container } = render(<MarketplaceFooter />);
            const footer = container.querySelector('footer');
            expect(footer).toHaveClass('bg-neutral-900');
        });

        it('applies text color for dark theme', () => {
            const { container } = render(<MarketplaceFooter />);
            const footer = container.querySelector('footer');
            expect(footer).toHaveClass('text-neutral-300');
        });
    });
});
