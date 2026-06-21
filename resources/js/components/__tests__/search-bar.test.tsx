import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchBar } from '../search-bar';

// Mock Inertia router - must be at top level
vi.mock('@inertiajs/react', () => ({
    router: {
        get: vi.fn(),
    },
}));

import { router } from '@inertiajs/react';
const mockRouterGet = router.get as ReturnType<typeof vi.fn>;

describe('SearchBar', () => {
    beforeEach(() => {
        mockRouterGet.mockClear();
    });

    describe('Rendering', () => {
        it('renders search input with default placeholder', () => {
            render(<SearchBar />);
            const input = screen.getByPlaceholderText(
                'Search for scripts, plugins, themes...',
            );
            expect(input).toBeInTheDocument();
        });

        it('renders search input with custom placeholder', () => {
            render(<SearchBar placeholder="Custom placeholder" />);
            const input = screen.getByPlaceholderText('Custom placeholder');
            expect(input).toBeInTheDocument();
        });

        it('renders search button', () => {
            render(<SearchBar />);
            const button = screen.getByRole('button', { name: 'Search' });
            expect(button).toBeInTheDocument();
        });

        it('renders search icon', () => {
            const { container } = render(<SearchBar />);
            const icon = container.querySelector('svg');
            expect(icon).toBeInTheDocument();
        });
    });

    describe('Initial Query', () => {
        it('populates input with initialQuery', () => {
            render(<SearchBar initialQuery="react dashboard" />);
            const input = screen.getByDisplayValue('react dashboard');
            expect(input).toBeInTheDocument();
        });

        it('renders empty input when no initialQuery provided', () => {
            render(<SearchBar />);
            const input = screen.getByRole('textbox');
            expect(input).toHaveValue('');
        });
    });

    describe('User Interaction', () => {
        it('updates input value when user types', () => {
            render(<SearchBar />);
            const input = screen.getByRole('textbox');

            fireEvent.change(input, { target: { value: 'wordpress' } });
            expect(input).toHaveValue('wordpress');
        });

        it('submits form with Enter key', () => {
            const onSearch = vi.fn();
            render(<SearchBar onSearch={onSearch} />);
            const input = screen.getByRole('textbox');

            fireEvent.change(input, { target: { value: 'vue template' } });
            fireEvent.submit(input.closest('form')!);

            expect(onSearch).toHaveBeenCalledWith('vue template');
        });

        it('submits form when search button is clicked', () => {
            const onSearch = vi.fn();
            render(<SearchBar onSearch={onSearch} />);
            const input = screen.getByRole('textbox');
            const button = screen.getByRole('button', { name: 'Search' });

            fireEvent.change(input, { target: { value: 'php script' } });
            fireEvent.click(button);

            expect(onSearch).toHaveBeenCalledWith('php script');
        });
    });

    describe('Search Behavior', () => {
        it('calls onSearch callback when provided', () => {
            const onSearch = vi.fn();
            render(<SearchBar onSearch={onSearch} />);
            const input = screen.getByRole('textbox');

            fireEvent.change(input, { target: { value: 'test query' } });
            fireEvent.submit(input.closest('form')!);

            expect(onSearch).toHaveBeenCalledWith('test query');
            expect(mockRouterGet).not.toHaveBeenCalled();
        });

        it('navigates to products page when no onSearch provided', () => {
            render(<SearchBar />);
            const input = screen.getByRole('textbox');

            fireEvent.change(input, { target: { value: 'laravel' } });
            fireEvent.submit(input.closest('form')!);

            expect(mockRouterGet).toHaveBeenCalledWith('/products', {
                search: 'laravel',
            });
        });

        it('can submit empty query', () => {
            const onSearch = vi.fn();
            render(<SearchBar onSearch={onSearch} />);
            const button = screen.getByRole('button', { name: 'Search' });

            fireEvent.click(button);

            expect(onSearch).toHaveBeenCalledWith('');
        });
    });

    describe('Size Variants', () => {
        it('applies default size styles', () => {
            const { container } = render(<SearchBar />);
            const input = container.querySelector('.h-10');
            expect(input).toBeInTheDocument();
        });

        it('applies large size styles', () => {
            const { container } = render(<SearchBar size="lg" />);
            const input = container.querySelector('.h-12');
            const button = container.querySelector('.px-8');
            expect(input).toBeInTheDocument();
            expect(button).toBeInTheDocument();
        });

        it('renders larger icon for large size', () => {
            const { container } = render(<SearchBar size="lg" />);
            const icon = container.querySelector('.h-5.w-5');
            expect(icon).toBeInTheDocument();
        });

        it('renders smaller icon for default size', () => {
            const { container } = render(<SearchBar />);
            const icon = container.querySelector('.h-4.w-4');
            expect(icon).toBeInTheDocument();
        });
    });

    describe('Custom Styling', () => {
        it('applies custom className to form', () => {
            const { container } = render(
                <SearchBar className="custom-search-bar" />,
            );
            const form = container.querySelector('.custom-search-bar');
            expect(form).toBeInTheDocument();
        });
    });

    describe('Form Submission', () => {
        it('prevents default form submission behavior', () => {
            const onSearch = vi.fn();
            render(<SearchBar onSearch={onSearch} />);
            const form = screen.getByRole('textbox').closest('form')!;

            const submitEvent = new Event('submit', {
                bubbles: true,
                cancelable: true,
            });
            const preventDefaultSpy = vi.spyOn(submitEvent, 'preventDefault');

            fireEvent(form, submitEvent);

            expect(preventDefaultSpy).toHaveBeenCalled();
        });
    });
});
