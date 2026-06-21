import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User | null;
    seller: SellerStatusData;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    auth: Auth;
    sidebarOpen: boolean;
    dashboardMode: 'buyer' | 'seller' | null;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    avatar_url?: string;
    bio?: string;
    website?: string;
    status: 'active' | 'banned' | 'suspended';
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    roles?: Role[];
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

// ============================================================================
// RBAC Types
// ============================================================================

export interface Role {
    id: number;
    name: string;
    display_name: string;
    description?: string;
    permissions?: Permission[];
    created_at: string;
    updated_at: string;
}

export interface Permission {
    id: number;
    name: string;
    display_name: string;
    description?: string;
    group?: string;
    created_at: string;
    updated_at: string;
}

// ============================================================================
// Product Types
// ============================================================================

export interface Product {
    id: number;
    slug: string;
    title: string;
    short_description: string;
    long_description: string;
    rich_description?: string; // Rich text description (HTML/Markdown)
    key_features?: KeyFeature[]; // Array of key features
    demo_url?: string; // Live preview URL
    price: number;
    currency: string;
    status:
        | 'draft'
        | 'pending_approval'
        | 'published'
        | 'rejected'
        | 'disabled';
    version: string;
    main_image_url: string;
    gallery_image_urls: string[];
    tech_stack: string[];
    total_sales: number;
    average_rating: number;
    rating_count: number;
    seller: ProductSeller;
    category: Category;
    created_at: string;
    updated_at: string;
}

export interface KeyFeature {
    icon?: string;
    title: string;
    description: string;
}

export interface ProductSeller {
    id: number;
    name: string;
    avatar_url?: string;
    display_name?: string;
}

export interface ProductSummary {
    id: number;
    slug: string;
    title: string;
    short_description: string;
    price: number;
    currency: string;
    main_image_url: string;
    demo_url?: string; // Live preview URL
    average_rating: number;
    rating_count: number;
    total_sales: number;
    seller: ProductSeller;
    tags?: string[]; // Optional - may not be present in all responses
    is_featured?: boolean;
    is_new?: boolean;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    description?: string;
    parent_category_id?: number;
    products_count: number; // Laravel withCount convention
    image_url?: string;
    created_at: string;
    updated_at: string;
}

// ============================================================================
// Review Types
// ============================================================================

export interface Review {
    id: number;
    product_id: number;
    user: ReviewUser;
    rating: number; // 1-5
    title: string | null;
    body: string | null;
    is_verified_purchase: boolean;
    is_featured: boolean;
    created_at: string;
    updated_at: string;
}

export interface ReviewUser {
    id: number;
    name: string;
    avatar_url?: string;
}

export interface ReviewStats {
    average_rating: number;
    rating_count: number;
    distribution: {
        1: number;
        2: number;
        3: number;
        4: number;
        5: number;
    };
}

// ============================================================================
// API Response Types
// ============================================================================

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        current_page: number;
        from: number;
        last_page: number;
        per_page: number;
        to: number;
        total: number;
    };
    links: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
    };
}

export interface ProductListResponse extends PaginatedResponse<ProductSummary> {
    filters?: {
        categories: Category[];
        price_range: { min: number; max: number };
        ratings: number[];
        tags: string[];
    };
}

export interface CategoryListResponse {
    data: Category[];
}

// ============================================================================
// Filter & Search Types
// ============================================================================

export interface ProductFilters {
    category_ids?: number[];
    min_price?: number;
    max_price?: number;
    min_rating?: number;
    tags?: string[];
    search?: string;
    sort_by?: 'newest' | 'popular' | 'price_low' | 'price_high' | 'rating';
    page?: number;
    per_page?: number;
}

export interface CategoryFilters {
    search?: string;
    parent_id?: number;
    sort_by?: 'name_asc' | 'name_desc' | 'products_asc' | 'products_desc';
}

// ============================================================================
// Download Types
// ============================================================================

export interface DownloadUrlResponse {
    url: string;
    expires_at: string;
    file_size: number;
    version: string;
}

export interface DownloadStats {
    download_count: number;
    download_limit: number | null;
    download_expires_at: string | null;
    downloads_remaining: number | null;
    can_download: boolean;
}

export interface DownloadError {
    message: string;
    code?: string;
}

// ============================================================================
// Vendor / Seller Types
// ============================================================================

export interface SellerProfile {
    id: number;
    user_id: number;
    display_name: string | null;
    company_name: string | null;
    country: string | null;
    bio: string | null;
    website: string | null;
    status: 'pending' | 'approved' | 'rejected' | 'suspended';
    approved_at: string | null;
    approved_by: number | null;
    rejection_reason: string | null;
    created_at: string;
    updated_at: string;
    user?: User;
}

export interface SellerApplicationData {
    display_name?: string;
    company_name?: string;
    country: string;
    bio?: string;
    website?: string;
    terms_accepted: boolean;
}

export interface SellerDashboardMetrics {
    products_count: number;
    total_orders: number;
    total_sales: number;
    gross_revenue: number;
    platform_fees: number;
    net_revenue: number;
    commission_percentage: number;
    recent_sales_30d: number;
    profile_status: string;
    member_since: string;
}

export interface SellerStatusResponse {
    has_profile: boolean;
    is_approved: boolean;
    status: string | null;
    profile: SellerProfile | null;
}

export interface SellerStatusData {
    has_profile: boolean;
    is_approved: boolean;
    status: string | null;
    profile: SellerProfile | null;
}

// ============================================================================
// Dashboard Types
// ============================================================================

export interface DashboardStats {
    total_orders: number;
    total_spent: number;
    downloads_available: number;
    currency: string;
}

export interface DashboardOrderSummary {
    id: number;
    order_number: string;
    total: number;
    currency: string;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
    created_at: string;
    items_count: number;
}

export interface DashboardData {
    stats: DashboardStats;
    recent_orders: DashboardOrderSummary[];
}

// ============================================================================
// Payout Types
// ============================================================================

export interface PayoutRecord {
    id: number;
    seller_id: number;
    amount: number;
    currency: string;
    period_start: string;
    period_end: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    notes: string | null;
    processed_at: string | null;
    processed_by: number | null;
    transaction_reference: string | null;
    created_at: string;
    updated_at: string;
    seller?: {
        display_name: string;
        user?: {
            name: string;
            email: string;
        };
    };
}

// ============================================================================
// Community Types
// ============================================================================

export interface BlogCategory {
    id: number;
    name: string;
    slug: string;
    count?: number;
}

export interface BlogAuthor {
    id: number;
    name: string;
    avatar: string;
    role: string;
}

export interface BlogPost {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    featuredImage: string;
    category: BlogCategory;
    author: BlogAuthor;
    publishedAt: string;
    readTime: number;
    featured: boolean;
}

export interface SuccessStory {
    id: number;
    title: string;
    name: string;
    avatar: string;
    location: string;
    role: string;
    earnings: string;
    timeToSuccess: string;
    story: string;
    products: number;
    totalSales: number;
    featured: boolean;
    quote: string;
}

export interface SuccessStoryStats {
    totalEarnings: string;
    successStories: number;
    topEarners: string;
    countries: string;
}

export interface Event {
    id: number;
    title: string;
    description: string;
    type: 'conference' | 'webinar' | 'workshop' | 'meetup';
    startDate: string;
    endDate: string;
    location: string;
    image: string;
    attendees: number;
    isVirtual: boolean;
    registrationUrl: string;
    recordingUrl?: string;
    featured?: boolean;
}

export interface ForumTopic {
    id: number;
    title: string;
    author: string;
    replies: number;
    views: number;
    lastActivity: string;
    category: string;
    isHot?: boolean;
}
