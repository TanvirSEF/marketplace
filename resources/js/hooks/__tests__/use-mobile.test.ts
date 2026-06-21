import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock matchMedia before importing the hook
const matchMediaMock = {
    matches: false,
    media: '(max-width: 767px)',
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
};

Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation(() => matchMediaMock),
});

import { useIsMobile } from '../use-mobile';

describe('useIsMobile', () => {
    beforeEach(() => {
        // Reset mocks before each test
        matchMediaMock.matches = false;
        matchMediaMock.addEventListener.mockClear();
        matchMediaMock.removeEventListener.mockClear();
    });

    describe('Desktop Detection', () => {
        it('returns false when viewport is wider than mobile breakpoint', () => {
            matchMediaMock.matches = false;

            const { result } = renderHook(() => useIsMobile());
            expect(result.current).toBe(false);
        });
    });

    describe('Hook Lifecycle', () => {
        it('does not throw errors when mounting', () => {
            expect(() => renderHook(() => useIsMobile())).not.toThrow();
        });

        it('does not throw errors when unmounting', () => {
            const { unmount } = renderHook(() => useIsMobile());
            expect(() => unmount()).not.toThrow();
        });
    });

    describe('Server-Side Rendering', () => {
        it('returns false during SSR', () => {
            // Temporarily remove window.matchMedia
            const originalMatchMedia = window.matchMedia;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            delete (window as any).matchMedia;

            const { result } = renderHook(() => useIsMobile());
            expect(result.current).toBe(false);

            // Restore window.matchMedia
            window.matchMedia = originalMatchMedia;
        });
    });
});
