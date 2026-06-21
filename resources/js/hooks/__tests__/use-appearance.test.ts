import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initializeTheme, useAppearance } from '../use-appearance';

describe('useAppearance', () => {
    beforeEach(() => {
        // Clear localStorage before each test
        localStorage.clear();

        // Mock document
        Object.defineProperty(document, 'documentElement', {
            value: {
                classList: {
                    toggle: vi.fn(),
                },
                style: {},
            },
            writable: true,
        });

        // Mock document.cookie
        Object.defineProperty(document, 'cookie', {
            writable: true,
            value: '',
        });

        // Mock matchMedia
        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: vi.fn().mockImplementation((query) => ({
                matches: false,
                media: query,
                onchange: null,
                addListener: vi.fn(),
                removeListener: vi.fn(),
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
                dispatchEvent: vi.fn(),
            })),
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('Hook Initialization', () => {
        it('initializes with system theme by default', () => {
            const { result } = renderHook(() => useAppearance());
            expect(result.current.appearance).toBe('system');
        });

        it('resolves to light when system preference is light', () => {
            window.matchMedia = vi.fn().mockImplementation(() => ({
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            }));

            const { result } = renderHook(() => useAppearance());
            expect(result.current.resolvedAppearance).toBe('light');
        });

        it('resolves to dark when system preference is dark', () => {
            window.matchMedia = vi.fn().mockImplementation((query) => ({
                matches: query === '(prefers-color-scheme: dark)',
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            }));

            const { result } = renderHook(() => useAppearance());
            expect(result.current.resolvedAppearance).toBe('dark');
        });
    });

    describe('Theme Updates', () => {
        it('updates appearance to light', () => {
            const { result } = renderHook(() => useAppearance());

            act(() => {
                result.current.updateAppearance('light');
            });

            expect(result.current.appearance).toBe('light');
            expect(result.current.resolvedAppearance).toBe('light');
        });

        it('updates appearance to dark', () => {
            const { result } = renderHook(() => useAppearance());

            act(() => {
                result.current.updateAppearance('dark');
            });

            expect(result.current.appearance).toBe('dark');
            expect(result.current.resolvedAppearance).toBe('dark');
        });

        it('updates appearance to system', () => {
            const { result } = renderHook(() => useAppearance());

            act(() => {
                result.current.updateAppearance('system');
            });

            expect(result.current.appearance).toBe('system');
        });

        it('persists appearance in localStorage', () => {
            const { result } = renderHook(() => useAppearance());

            act(() => {
                result.current.updateAppearance('dark');
            });

            expect(localStorage.getItem('appearance')).toBe('dark');
        });

        it('sets cookie when appearance is updated', () => {
            const { result } = renderHook(() => useAppearance());

            act(() => {
                result.current.updateAppearance('light');
            });

            // Cookie should be set
            expect(document.cookie).toContain('appearance=light');
        });
    });

    describe('initializeTheme', () => {
        it('sets system theme when no preference stored', () => {
            initializeTheme();
            expect(localStorage.getItem('appearance')).toBe('system');
        });

        it('loads stored appearance from localStorage', () => {
            localStorage.setItem('appearance', 'dark');
            initializeTheme();

            const { result } = renderHook(() => useAppearance());
            expect(result.current.appearance).toBe('dark');
        });

        it('applies theme to document element', () => {
            const toggleMock = vi.fn();
            Object.defineProperty(document, 'documentElement', {
                value: {
                    classList: {
                        toggle: toggleMock,
                    },
                    style: {},
                },
                writable: true,
            });

            initializeTheme();
            expect(toggleMock).toHaveBeenCalled();
        });
    });
});
