import { NavUser } from '@/components/nav-user';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { dashboard, home } from '@/routes';
import { index as ordersIndex } from '@/routes/orders';
import { edit as editProfile } from '@/routes/profile';
import {
    apply as becomeSeller,
    dashboard as sellerDashboard,
} from '@/routes/seller';
import { index as sellerProductsIndex } from '@/routes/seller/products';
import { type NavItem, type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Calendar,
    ChevronRight,
    Cog,
    FileText,
    FolderTree,
    ImageIcon,
    LayoutGrid,
    Package,
    Settings,
    Shield,
    ShoppingBag,
    ShoppingCart,
    Star,
    Store,
    TrendingUp,
    UserPlus,
    Users,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import AppLogo from './app-logo';

// Menu item with optional children for collapsible sections
interface MenuItem extends NavItem {
    children?: { title: string; href: string }[];
}

export function AppSidebar() {
    const { auth, dashboardMode } = usePage<SharedData>().props;

    // Check if user is an admin
    const isAdmin = auth.user?.roles?.some((role) => role.name === 'admin');

    // Check if user is a verified seller
    const isVerifiedSeller = auth.seller.is_approved;

    // Check if we're in the admin section using window.location
    const isAdminSection =
        typeof window !== 'undefined' &&
        window.location.pathname.startsWith('/admin');

    // Check if we're in the seller section
    const isSellerSection =
        typeof window !== 'undefined' &&
        window.location.pathname.startsWith('/seller');

    // Determine current mode for verified sellers
    const currentMode: 'buyer' | 'seller' = isSellerSection
        ? 'seller'
        : dashboardMode || 'buyer';

    // Admin navigation items with collapsible sections
    const adminNavItems: MenuItem[] = isAdmin
        ? [
              {
                  title: 'Dashboard',
                  href: '/admin/dashboard',
                  icon: LayoutGrid,
              },
              {
                  title: 'Users',
                  href: '/admin/users',
                  icon: Users,
              },
              {
                  title: 'Sellers',
                  href: '/admin/sellers',
                  icon: Store,
              },
              {
                  title: 'Products',
                  href: '/admin/products',
                  icon: Package,
                  children: [
                      { title: 'All Products', href: '/admin/products' },
                      {
                          title: 'Pending Approval',
                          href: '/admin/products/pending',
                      },
                  ],
              },
              {
                  title: 'Categories',
                  href: '/admin/categories',
                  icon: FolderTree,
              },
              {
                  title: 'Sales',
                  href: '/admin/sales',
                  icon: ShoppingBag,
                  children: [
                      { title: 'Analytics', href: '/admin/sales' },
                      { title: 'All Orders', href: '/admin/sales/orders' },
                  ],
              },
              {
                  title: 'Payouts',
                  href: '/admin/payouts',
                  icon: Wallet,
              },
              {
                  title: 'Blog',
                  href: '/admin/blog',
                  icon: FileText,
                  children: [
                      { title: 'All Posts', href: '/admin/blog' },
                      { title: 'Categories', href: '/admin/blog/categories' },
                  ],
              },
              {
                  title: 'Success Stories',
                  href: '/admin/success-stories',
                  icon: Star,
              },
              {
                  title: 'Events',
                  href: '/admin/events',
                  icon: Calendar,
              },
              {
                  title: 'Media',
                  href: '/admin/media',
                  icon: ImageIcon,
              },
              {
                  title: 'Analytics',
                  href: '/admin/analytics',
                  icon: TrendingUp,
              },
              {
                  title: 'Settings',
                  href: '/admin/settings',
                  icon: Cog,
              },
          ]
        : [];

    // Buyer mode navigation items
    const buyerNavItems: MenuItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        },
        {
            title: 'My Orders',
            href: ordersIndex(),
            icon: ShoppingBag,
        },
        {
            title: 'Browse Marketplace',
            href: home(),
            icon: Store,
        },
    ];

    // Seller mode navigation items with collapsible sections
    const sellerNavItems: MenuItem[] = [
        {
            title: 'Seller Dashboard',
            href: sellerDashboard(),
            icon: TrendingUp,
        },
        {
            title: 'My Products',
            href: sellerProductsIndex(),
            icon: Package,
            children: [
                { title: 'All Products', href: '/seller/products' },
                { title: 'Add New', href: '/seller/products/create' },
            ],
        },
        {
            title: 'Sales',
            href: '/seller/sales',
            icon: ShoppingBag,
        },
        {
            title: 'Payments',
            href: '/seller/payments',
            icon: Wallet,
        },
        {
            title: 'API Tokens',
            href: '/settings/api-tokens',
            icon: Cog,
        },
    ];

    // Build navigation based on user type and mode
    let mainNavItems: MenuItem[] = [];

    if (isVerifiedSeller) {
        if (currentMode === 'seller') {
            mainNavItems = [...sellerNavItems];
        } else {
            mainNavItems = [...buyerNavItems];
        }
    } else if (auth.seller.has_profile) {
        mainNavItems = [...buyerNavItems];
    } else {
        mainNavItems = [
            ...buyerNavItems,
            {
                title: 'Become a Seller',
                href: becomeSeller(),
                icon: UserPlus,
            },
        ];
    }

    // Add admin navigation for admin users (when not in admin section)
    if (isAdmin && !isAdminSection) {
        mainNavItems.push({
            title: 'Admin',
            href: '/admin/dashboard',
            icon: Shield,
        });
    }

    // Settings always at the end
    mainNavItems.push({
        title: 'Settings',
        href: editProfile(),
        icon: Settings,
    });

    // Use admin nav items when in admin section, otherwise use main nav items
    const navItems = isAdminSection && isAdmin ? adminNavItems : mainNavItems;

    // Initialize open sections based on current URL
    const getInitialOpenSections = () => {
        if (typeof window === 'undefined') return [];
        const currentPath = window.location.pathname;
        const openSections: string[] = [];

        // Check current nav items for active children
        navItems.forEach((item) => {
            if (item.children) {
                const hasActiveChild = item.children.some(
                    (child) =>
                        currentPath === child.href ||
                        currentPath.startsWith(child.href + '/'),
                );
                if (hasActiveChild) {
                    openSections.push(item.title);
                }
            }
        });

        return openSections;
    };

    // Track expanded menu sections
    const [openSections, setOpenSections] = useState<string[]>(
        getInitialOpenSections,
    );

    const toggleSection = (title: string) => {
        setOpenSections((prev) =>
            prev.includes(title)
                ? prev.filter((t) => t !== title)
                : [...prev, title],
        );
    };

    // Handle dashboard mode toggle for verified sellers
    const handleModeSwitch = (mode: 'buyer' | 'seller') => {
        if (mode === currentMode) return;

        router.post(
            '/dashboard/mode',
            { mode },
            {
                preserveState: false,
                onFinish: () => {
                    if (mode === 'seller') {
                        router.visit('/seller/dashboard');
                    } else {
                        router.visit('/dashboard');
                    }
                },
            },
        );
    };

    const isItemActive = (href: string | { url: string; method?: string }) => {
        if (typeof window === 'undefined') return false;
        const hrefString = typeof href === 'string' ? href : href.url;
        return window.location.pathname === hrefString;
    };

    const isParentActive = (item: MenuItem) => {
        if (!item.children) return isItemActive(item.href);
        return item.children.some((child) => isItemActive(child.href));
    };

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-r-0 bg-sidebar"
        >
            <SidebarHeader className="border-b border-sidebar-border/50 p-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-sidebar-accent/50"
                        >
                            <Link
                                href={
                                    isAdminSection
                                        ? '/admin/dashboard'
                                        : dashboard()
                                }
                                prefetch
                            >
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-0 px-2 py-3">
                <SidebarMenu className="gap-1">
                    {navItems.map((item) =>
                        item.children ? (
                            <Collapsible
                                key={item.title}
                                open={openSections.includes(item.title)}
                                onOpenChange={() => toggleSection(item.title)}
                                className="group/collapsible"
                            >
                                <SidebarMenuItem>
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton
                                            className="w-full justify-between data-[active=false]:hover:bg-sidebar-accent/50 data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:hover:bg-sidebar-primary data-[active=true]:hover:text-sidebar-primary-foreground"
                                            isActive={isParentActive(item)}
                                        >
                                            <div className="flex items-center gap-3">
                                                {item.icon && (
                                                    <item.icon className="size-4 shrink-0" />
                                                )}
                                                <span>{item.title}</span>
                                            </div>
                                            <ChevronRight className="size-4 shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                        <SidebarMenuSub>
                                            {item.children.map((child) => (
                                                <SidebarMenuSubItem
                                                    key={child.title}
                                                >
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        isActive={isItemActive(
                                                            child.href,
                                                        )}
                                                        className="hover:bg-sidebar-accent/50 data-[active=true]:bg-sidebar-primary/80 data-[active=true]:text-sidebar-primary-foreground data-[active=true]:hover:bg-sidebar-primary/80 data-[active=true]:hover:text-sidebar-primary-foreground"
                                                    >
                                                        <Link href={child.href}>
                                                            <span>
                                                                {child.title}
                                                            </span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            ))}
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </SidebarMenuItem>
                            </Collapsible>
                        ) : (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={isItemActive(item.href)}
                                    className="hover:bg-sidebar-accent/50 data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground"
                                >
                                    <Link href={item.href} prefetch>
                                        {item.icon && (
                                            <item.icon className="size-4 shrink-0" />
                                        )}
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ),
                    )}
                </SidebarMenu>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/50 p-2">
                {/* Dashboard Mode Toggle for Verified Sellers */}
                {isVerifiedSeller && !isAdminSection && (
                    <div className="mb-4">
                        <div className="rounded-lg bg-sidebar-accent/30 p-2">
                            <p className="mb-2 px-2 text-xs font-medium text-sidebar-foreground/70">
                                Dashboard Mode
                            </p>
                            <div className="flex gap-1">
                                <button
                                    onClick={() => handleModeSwitch('buyer')}
                                    className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                                        currentMode === 'buyer'
                                            ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
                                            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                                    }`}
                                >
                                    <ShoppingCart className="h-4 w-4" />
                                    <span className="hidden lg:inline">
                                        Buyer
                                    </span>
                                </button>
                                <button
                                    onClick={() => handleModeSwitch('seller')}
                                    className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                                        currentMode === 'seller'
                                            ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
                                            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                                    }`}
                                >
                                    <TrendingUp className="h-4 w-4" />
                                    <span className="hidden lg:inline">
                                        Seller
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
