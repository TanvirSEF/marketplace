import { SearchBar } from '@/components/search-bar';
import { Button } from '@/components/ui/button';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useCart } from '@/contexts/cart-context';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { LayoutDashboard, Menu, ShoppingCart, User } from 'lucide-react';
import { useMemo } from 'react';
import AppLogo from './app-logo';
import { CartDrawer } from './cart-drawer';

const categories = [
    { name: 'Web Themes & Templates', href: '/category/web-themes' },
    { name: 'Code', href: '/category/code' },
    { name: 'Video', href: '/category/video' },
    { name: 'Audio', href: '/category/audio' },
    { name: 'Graphics', href: '/category/graphics' },
    { name: 'Photos', href: '/category/photos' },
    { name: '3D Files', href: '/category/3d-files' },
];

const ourProducts = [
    { name: 'Premium Themes', href: '/category/premium-themes' },
    { name: 'WordPress Plugins', href: '/category/wordpress-plugins' },
    { name: 'Mobile Apps', href: '/category/mobile-apps' },
    { name: 'PHP Scripts', href: '/category/php-scripts' },
];

export function MarketplaceHeader() {
    const { itemCount, toggleCart } = useCart();
    const { auth } = usePage<SharedData>().props;

    const userState = useMemo(() => {
        const isAuthenticated = !!auth?.user;
        const isAdmin = Array.isArray(auth?.user?.roles) && 
            auth.user.roles.some((role) => role.name === 'admin');
        const isApprovedSeller = auth?.seller?.is_approved === true;

        let dashboardRoute = '/dashboard';
        let dashboardText = 'Dashboard';

        if (isAdmin) {
            dashboardRoute = '/admin/dashboard';
            dashboardText = 'Admin Dashboard';
        } else if (isApprovedSeller) {
            dashboardRoute = '/seller/dashboard';
            dashboardText = 'Seller Dashboard';
        }

        return {
            isAuthenticated,
            dashboardRoute,
            dashboardText,
        };
    }, [auth]);

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
            {/* Top Bar */}
            <div className="border-b bg-muted/30">
                <div className="container flex h-10 items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                        {!userState.isAuthenticated && (
                            <Link
                                href="/become-seller"
                                className="text-muted-foreground hover:text-foreground"
                            >
                                Become a Seller
                            </Link>
                        )}
                        <Link
                            href="/help"
                            className="text-muted-foreground hover:text-foreground"
                        >
                            Help & Support
                        </Link>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link
                            href="/about"
                            className="text-muted-foreground hover:text-foreground"
                        >
                            About Us
                        </Link>
                        <Link
                            href="/blog"
                            className="text-muted-foreground hover:text-foreground"
                        >
                            Blog
                        </Link>
                    </div>
                </div>
            </div>

            {/* Main Header */}
            <div className="container">
                <div className="flex h-16 items-center justify-between gap-4">
                    {/* Mobile Menu */}
                    <div className="lg:hidden">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-9 w-9"
                                >
                                    <Menu className="h-5 w-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-80">
                                <SheetTitle className="sr-only">
                                    Navigation Menu
                                </SheetTitle>
                                <SheetHeader className="mb-6">
                                    <AppLogo />
                                </SheetHeader>
                                <div className="flex flex-col space-y-4">
                                    <div className="space-y-2">
                                        <h3 className="font-semibold">
                                            Categories
                                        </h3>
                                        {categories.map((category) => (
                                            <Link
                                                key={category.name}
                                                href={category.href}
                                                className="block py-2 text-sm text-muted-foreground hover:text-foreground"
                                            >
                                                {category.name}
                                            </Link>
                                        ))}
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="font-semibold">
                                            Our Products
                                        </h3>
                                        {ourProducts.map((product) => (
                                            <Link
                                                key={product.name}
                                                href={product.href}
                                                className="block py-2 text-sm text-muted-foreground hover:text-foreground"
                                            >
                                                {product.name}
                                            </Link>
                                        ))}
                                    </div>
                                    {/* Mobile Auth Buttons */}
                                    {userState.isAuthenticated ? (
                                        <Button
                                            className="w-full"
                                            size="lg"
                                            asChild
                                        >
                                            <Link href={userState.dashboardRoute}>
                                                <LayoutDashboard className="mr-2 h-4 w-4" />
                                                {userState.dashboardText}
                                            </Link>
                                        </Button>
                                    ) : (
                                        <>
                                            <Button
                                                className="w-full"
                                                size="lg"
                                                asChild
                                            >
                                                <Link href="/become-seller">
                                                    Start Selling
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="w-full"
                                                size="lg"
                                                asChild
                                            >
                                                <Link href="/login">
                                                    <User className="mr-2 h-4 w-4" />
                                                    Sign In
                                                </Link>
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>

                    {/* Logo */}
                    <Link href="/" className="flex items-center">
                        <AppLogo />
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden flex-1 items-center gap-4 lg:flex">
                        <NavigationMenu className="mx-4">
                            <NavigationMenuList>
                                {/* Categories Dropdown */}
                                <NavigationMenuItem>
                                    <NavigationMenuTrigger className="h-9">
                                        Categories
                                    </NavigationMenuTrigger>
                                    <NavigationMenuContent>
                                        <ul className="grid w-100 gap-3 p-4 md:w-125 md:grid-cols-2">
                                            {categories.map((category) => (
                                                <li key={category.name}>
                                                    <NavigationMenuLink asChild>
                                                        <Link
                                                            href={category.href}
                                                            className={cn(
                                                                'block space-y-1 rounded-md p-3 leading-none no-underline transition-colors outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
                                                            )}
                                                        >
                                                            <div className="text-sm leading-none font-medium">
                                                                {category.name}
                                                            </div>
                                                        </Link>
                                                    </NavigationMenuLink>
                                                </li>
                                            ))}
                                        </ul>
                                    </NavigationMenuContent>
                                </NavigationMenuItem>

                                {/* Our Products Dropdown */}
                                <NavigationMenuItem>
                                    <NavigationMenuTrigger className="h-9">
                                        Our Products
                                    </NavigationMenuTrigger>
                                    <NavigationMenuContent>
                                        <ul className="grid w-100 gap-3 p-4">
                                            {ourProducts.map((product) => (
                                                <li key={product.name}>
                                                    <NavigationMenuLink asChild>
                                                        <Link
                                                            href={product.href}
                                                            className={cn(
                                                                'block space-y-1 rounded-md p-3 leading-none no-underline transition-colors outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
                                                            )}
                                                        >
                                                            <div className="text-sm leading-none font-medium">
                                                                {product.name}
                                                            </div>
                                                        </Link>
                                                    </NavigationMenuLink>
                                                </li>
                                            ))}
                                        </ul>
                                    </NavigationMenuContent>
                                </NavigationMenuItem>
                            </NavigationMenuList>
                        </NavigationMenu>

                        {/* Search Bar */}
                        <div className="max-w-xl flex-1">
                            <SearchBar placeholder="Search for products..." />
                        </div>
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center gap-2">
                        {/* Desktop Auth Buttons */}
                        {userState.isAuthenticated ? (
                            <Button
                                variant="default"
                                className="hidden lg:flex"
                                asChild
                            >
                                <Link href={userState.dashboardRoute}>
                                    <LayoutDashboard className="mr-2 h-4 w-4" />
                                    {userState.dashboardText}
                                </Link>
                            </Button>
                        ) : (
                            <>
                                <Button
                                    variant="default"
                                    className="hidden lg:flex"
                                    asChild
                                >
                                    <Link href="/become-seller">
                                        Start Selling
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    className="hidden lg:flex"
                                    asChild
                                >
                                    <Link href="/login">
                                        <User className="mr-2 h-4 w-4" />
                                        Sign In
                                    </Link>
                                </Button>
                            </>
                        )}

                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative h-9 w-9"
                            onClick={toggleCart}
                        >
                            <ShoppingCart className="h-5 w-5" />
                            {itemCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                                    {itemCount}
                                </span>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Mobile Search Bar */}
                <div className="pb-4 lg:hidden">
                    <SearchBar placeholder="Search for products..." />
                </div>
            </div>

            {/* Cart Drawer */}
            <CartDrawer />
        </header>
    );
}
