import { ReactNode } from 'react';
import { vi } from 'vitest';

/**
 * Mock Inertia.js for component testing
 * Provides stubs for Inertia hooks and router methods
 */

interface MockLinkProps {
    children: ReactNode;
    [key: string]: unknown;
}

export const mockInertiaLink = vi.fn(
    ({ children, ...props }: MockLinkProps) => {
        return <a {...props}>{children}</a>;
    },
);

interface MockHeadProps {
    children: ReactNode;
}

export const mockHead = vi.fn(({ children }: MockHeadProps) => <>{children}</>);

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
    Head: mockHead,
}));
