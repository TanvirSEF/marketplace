import type { ReactNode } from 'react';
import { vi } from 'vitest';

/**
 * Mock Inertia.js for component testing
 * Provides stubs for Inertia hooks and router methods
 */

export const mockInertiaLink = vi.fn(
    ({
        children,
        ...props
    }: {
        children: ReactNode;
        [key: string]: unknown;
    }) => {
        return { type: 'a', props: { ...props, children } };
    },
);

export const mockUsePage = vi.fn(() => ({
    props: {
        auth: {
            user: null,
        },
        flash: {},
    },
    url: '/',
    component: 'Dashboard',
    version: '1',
}));

export const mockRouter = {
    visit: vi.fn(),
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    reload: vi.fn(),
    replace: vi.fn(),
    remember: vi.fn(),
    restore: vi.fn(),
    on: vi.fn(),
};

// Mock Inertia modules
vi.mock('@inertiajs/react', () => ({
    Link: mockInertiaLink,
    usePage: mockUsePage,
    router: mockRouter,
    Head: vi.fn(({ children }: { children: ReactNode }) => children),
}));
