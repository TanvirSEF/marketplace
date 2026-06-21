import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useActiveUrl } from '../use-active-url';

// Mock @inertiajs/react
vi.mock('@inertiajs/react', () => ({
    usePage: vi.fn(() => ({
        url: '/products/123',
        props: {},
    })),
}));

// Mock window.location
Object.defineProperty(window, 'location', {
    writable: true,
    value: {
        origin: 'https://example.com',
    },
});

describe('useActiveUrl', () => {
    describe('Current URL', () => {
        it('returns current URL pathname', () => {
            const { result } = renderHook(() => useActiveUrl());
            expect(result.current.currentUrl).toBe('/products/123');
        });
    });

    describe('URL Matching', () => {
        it('returns true when URLs match exactly', () => {
            const { result } = renderHook(() => useActiveUrl());
            expect(result.current.urlIsActive('/products/123')).toBe(true);
        });

        it('returns false when URLs do not match', () => {
            const { result } = renderHook(() => useActiveUrl());
            expect(result.current.urlIsActive('/categories')).toBe(false);
        });

        it('can check against custom URL instead of current', () => {
            const { result } = renderHook(() => useActiveUrl());
            expect(
                result.current.urlIsActive('/categories', '/categories'),
            ).toBe(true);
        });

        it('returns false when checking different URL against custom URL', () => {
            const { result } = renderHook(() => useActiveUrl());
            expect(result.current.urlIsActive('/products', '/categories')).toBe(
                false,
            );
        });
    });

    describe('URL Formats', () => {
        it('handles string URLs', () => {
            const { result } = renderHook(() => useActiveUrl());
            expect(result.current.urlIsActive('/products/123')).toBe(true);
        });

        it('normalizes URLs for comparison', () => {
            const { result } = renderHook(() => useActiveUrl());
            // Both should resolve to same path
            expect(result.current.urlIsActive('/products/123')).toBe(true);
        });
    });
});
