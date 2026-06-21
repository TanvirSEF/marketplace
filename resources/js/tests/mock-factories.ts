import { Category, Product, Review, ReviewStats, User } from '@/types';

/**
 * Mock Factory for creating test data
 * Provides consistent test data generation for components and pages
 */

export const mockUser = (overrides: Partial<User> = {}): User => ({
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    email_verified_at: '2024-01-01T00:00:00.000000Z',
    two_factor_enabled: false,
    status: 'active' as const,
    created_at: '2024-01-01T00:00:00.000000Z',
    updated_at: '2024-01-01T00:00:00.000000Z',
    ...overrides,
});

export const mockCategory = (overrides: Partial<Category> = {}): Category => ({
    id: 1,
    name: 'UI Kits',
    slug: 'ui-kits',
    description: 'Beautiful UI component collections',
    products_count: 25,
    created_at: '2024-01-01T00:00:00.000000Z',
    updated_at: '2024-01-01T00:00:00.000000Z',
    ...overrides,
});

export const mockProduct = (overrides: Partial<Product> = {}): Product => ({
    id: 1,
    title: 'Premium React Dashboard',
    slug: 'premium-react-dashboard',
    short_description: 'A modern admin dashboard template',
    long_description: 'A comprehensive admin dashboard built with React',
    rich_description:
        '<h2>Premium Features</h2><p>Comprehensive admin dashboard</p>',
    demo_url: 'https://demo.example.com',
    main_image_url: 'https://placehold.co/800x600',
    gallery_image_urls: [
        'https://placehold.co/800x600',
        'https://placehold.co/800x600',
    ],
    price: 49.0,
    currency: 'USD',
    status: 'published' as const,
    version: '1.0.0',
    total_sales: 120,
    average_rating: 4.5,
    rating_count: 45,
    key_features: [
        {
            icon: 'check',
            title: 'Responsive Design',
            description: 'Works on all devices',
        },
    ],
    tech_stack: ['React', 'TypeScript', 'Tailwind CSS'],
    created_at: '2024-01-01T00:00:00.000000Z',
    updated_at: '2024-01-01T00:00:00.000000Z',
    category: mockCategory(),
    seller: {
        id: 1,
        name: 'Seller Name',
    },
    ...overrides,
});

export const mockReview = (overrides: Partial<Review> = {}): Review => ({
    id: 1,
    product_id: 1,
    rating: 5,
    title: 'Excellent Product',
    body: 'Great product! Highly recommended.',
    is_verified_purchase: true,
    is_featured: false,
    created_at: '2024-01-01T00:00:00.000000Z',
    updated_at: '2024-01-01T00:00:00.000000Z',
    user: {
        id: 1,
        name: 'Test User',
    },
    ...overrides,
});

export const mockReviewStats = (
    overrides: Partial<ReviewStats> = {},
): ReviewStats => ({
    average_rating: 4.5,
    rating_count: 100,
    distribution: {
        1: 2,
        2: 3,
        3: 10,
        4: 25,
        5: 60,
    },
    ...overrides,
});

/**
 * Create multiple products at once
 */
export const mockProducts = (
    count: number,
    overrides: Partial<Product> = {},
): Product[] => {
    return Array.from({ length: count }, (_, index) =>
        mockProduct({
            id: index + 1,
            title: `Product ${index + 1}`,
            slug: `product-${index + 1}`,
            ...overrides,
        }),
    );
};

/**
 * Create multiple categories at once
 */
export const mockCategories = (
    count: number,
    overrides: Partial<Category> = {},
): Category[] => {
    return Array.from({ length: count }, (_, index) =>
        mockCategory({
            id: index + 1,
            name: `Category ${index + 1}`,
            slug: `category-${index + 1}`,
            ...overrides,
        }),
    );
};

/**
 * Create multiple reviews at once
 */
export const mockReviews = (
    count: number,
    overrides: Partial<Review> = {},
): Review[] => {
    return Array.from({ length: count }, (_, index) =>
        mockReview({
            id: index + 1,
            rating: 5 - (index % 5), // Distribute ratings 5 to 1
            ...overrides,
        }),
    );
};
