/**
 * Documentation Data Structure
 * Central configuration for all documentation articles and navigation
 */

import {
    Rocket,
    ShoppingCart,
    CreditCard,
    Code2,
    type LucideIcon,
} from 'lucide-react';

// Types
export interface DocArticle {
    id: string;
    title: string;
    href: string;
    description: string;
    readTime: string;
    isNew?: boolean;
    isUpdated?: boolean;
    content?: string;
}

export interface DocCategory {
    id: string;
    title: string;
    description: string;
    icon: LucideIcon;
    href: string;
    articles: DocArticle[];
}

export interface DocBreadcrumb {
    title: string;
    href: string;
}

// Getting Started Articles
export const gettingStartedArticles: DocArticle[] = [
    {
        id: 'welcome',
        title: 'Welcome to Dev Market',
        href: '/docs/welcome',
        description: 'An introduction to the world\'s largest digital marketplace for code scripts, plugins, and assets.',
        readTime: '3 min',
        isNew: true,
    },
    {
        id: 'account',
        title: 'Creating Your Account',
        href: '/docs/account',
        description: 'Step-by-step guide to setting up your Dev Market account and profile.',
        readTime: '5 min',
    },
    {
        id: 'navigation',
        title: 'Navigating the Marketplace',
        href: '/docs/navigation',
        description: 'Learn how to efficiently browse and discover products on Dev Market.',
        readTime: '4 min',
        isNew: true,
    },
];

// Buyer Guide Articles
export const buyerGuideArticles: DocArticle[] = [
    {
        id: 'product-types',
        title: 'Understanding Product Types',
        href: '/docs/product-types',
        description: 'Explore the different categories of digital products available on Dev Market.',
        readTime: '6 min',
    },
    {
        id: 'browse',
        title: 'How to Browse Products',
        href: '/docs/browse',
        description: 'Master the search and filtering tools to find exactly what you need.',
        readTime: '3 min',
    },
    {
        id: 'purchase',
        title: 'Making a Purchase',
        href: '/docs/purchase',
        description: 'Complete guide to purchasing items securely on our platform.',
        readTime: '5 min',
    },
    {
        id: 'download',
        title: 'Downloading Your Items',
        href: '/docs/download',
        description: 'How to access and download your purchased digital products.',
        readTime: '3 min',
    },
    {
        id: 'licenses',
        title: 'License Types Explained',
        href: '/docs/licenses',
        description: 'Understand the different license options and what they mean for your projects.',
        readTime: '7 min',
        isNew: true,
    },
];

// Seller Hub Articles
export const sellerHubArticles: DocArticle[] = [
    {
        id: 'become-seller',
        title: 'Becoming a Seller',
        href: '/docs/become-seller',
        description: 'Everything you need to know to start selling on Dev Market.',
        readTime: '8 min',
    },
    {
        id: 'submission',
        title: 'Product Submission Guidelines',
        href: '/docs/submission',
        description: 'Standards and requirements for submitting products to the marketplace.',
        readTime: '10 min',
    },
    {
        id: 'pricing',
        title: 'Pricing Your Products',
        href: '/docs/pricing',
        description: 'Strategies and best practices for pricing your digital products competitively.',
        readTime: '5 min',
    },
    {
        id: 'sales',
        title: 'Managing Sales',
        href: '/docs/sales',
        description: 'How to track, manage, and optimize your sales performance.',
        readTime: '6 min',
    },
];

// Developer API Articles
export const developerApiArticles: DocArticle[] = [
    {
        id: 'api-overview',
        title: 'API Overview',
        href: '/docs/api/overview',
        description: 'Introduction to the Dev Market API and its capabilities.',
        readTime: '5 min',
    },
    {
        id: 'api-auth',
        title: 'Authentication',
        href: '/docs/api/auth',
        description: 'Learn how to authenticate your API requests securely.',
        readTime: '7 min',
    },
    {
        id: 'api-license-activation',
        title: 'License Activation API',
        href: '/docs/api/license-activation',
        description: 'Activate and manage software licenses programmatically.',
        readTime: '10 min',
        isNew: true,
    },
    {
        id: 'api-purchase-verification',
        title: 'Purchase Verification API',
        href: '/docs/api/purchase-verification',
        description: 'Verify purchase codes to validate licenses for your products.',
        readTime: '8 min',
    },
    {
        id: 'api-rest',
        title: 'REST API Reference',
        href: '/docs/api/rest',
        description: 'Complete reference documentation for all REST API endpoints.',
        readTime: '15 min',
    },
    {
        id: 'api-webhooks',
        title: 'Webhooks',
        href: '/docs/api/webhooks',
        description: 'Set up webhooks to receive real-time notifications for your applications.',
        readTime: '8 min',
    },
];

// All Categories
export const docCategories: DocCategory[] = [
    {
        id: 'getting-started',
        title: 'Getting Started',
        description: 'Learn the basics of Dev Market',
        icon: Rocket,
        href: '/docs#getting-started',
        articles: gettingStartedArticles,
    },
    {
        id: 'buyer-guide',
        title: 'Buyer Guide',
        description: 'Everything about purchasing items',
        icon: ShoppingCart,
        href: '/docs#buyer-guide',
        articles: buyerGuideArticles,
    },
    {
        id: 'seller-hub',
        title: 'Seller Hub',
        description: 'Start selling your digital products',
        icon: CreditCard,
        href: '/docs#seller-hub',
        articles: sellerHubArticles,
    },
    {
        id: 'developer-api',
        title: 'Developer API',
        description: 'Integrate with our platform',
        icon: Code2,
        href: '/docs#developer-api',
        articles: developerApiArticles,
    },
];

// Featured Articles
export const featuredArticles: DocArticle[] = [
    {
        id: 'quickstart',
        title: 'Quick Start Guide',
        href: '/docs/quickstart',
        description: 'Get up and running with Dev Market in minutes.',
        readTime: '5 min',
    },
    {
        id: 'best-practices',
        title: 'Best Practices for Sellers',
        href: '/docs/best-practices',
        description: 'Tips and strategies for successful selling.',
        readTime: '10 min',
    },
    {
        id: 'security',
        title: 'Security Guidelines',
        href: '/docs/security',
        description: 'Keep your account and products secure.',
        readTime: '6 min',
    },
    {
        id: 'faq',
        title: 'Frequently Asked Questions',
        href: '/faqs',
        description: 'Answers to common questions about Dev Market.',
        readTime: '8 min',
    },
];

// Helper function to get article by ID
export function getArticleById(id: string): DocArticle | undefined {
    const allArticles = [
        ...gettingStartedArticles,
        ...buyerGuideArticles,
        ...sellerHubArticles,
        ...developerApiArticles,
    ];
    return allArticles.find((article) => article.id === id);
}

// Helper function to get category by ID
export function getCategoryById(id: string): DocCategory | undefined {
    return docCategories.find((category) => category.id === id);
}

// Helper function to get related articles
export function getRelatedArticles(currentArticleId: string, limit: number = 4): DocArticle[] {
    const allArticles = [
        ...gettingStartedArticles,
        ...buyerGuideArticles,
        ...sellerHubArticles,
        ...developerApiArticles,
    ];
    
    return allArticles
        .filter((article) => article.id !== currentArticleId)
        .slice(0, limit);
}

// Helper function to get next/previous articles
export function getArticleNavigation(currentArticleId: string): {
    previous: DocArticle | null;
    next: DocArticle | null;
} {
    const allArticles = [
        ...gettingStartedArticles,
        ...buyerGuideArticles,
        ...sellerHubArticles,
        ...developerApiArticles,
    ];
    
    const currentIndex = allArticles.findIndex((article) => article.id === currentArticleId);
    
    return {
        previous: currentIndex > 0 ? allArticles[currentIndex - 1] : null,
        next: currentIndex < allArticles.length - 1 ? allArticles[currentIndex + 1] : null,
    };
}

// Search functionality
export function searchArticles(query: string): DocArticle[] {
    const normalizedQuery = query.toLowerCase().trim();
    if (!normalizedQuery) return [];
    
    const allArticles = [
        ...gettingStartedArticles,
        ...buyerGuideArticles,
        ...sellerHubArticles,
        ...developerApiArticles,
    ];
    
    return allArticles.filter((article) => {
        const searchableText = `${article.title} ${article.description}`.toLowerCase();
        return searchableText.includes(normalizedQuery);
    });
}
