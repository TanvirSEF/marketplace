import { Link } from '@inertiajs/react';
import {
    DollarSign,
    Facebook,
    Instagram,
    Linkedin,
    ShoppingBag,
    Twitter,
    Youtube,
} from 'lucide-react';
import AppLogoIcon from './app-logo-icon';

const footerLinks = {
    marketplace: [
        { name: 'All Products', href: '/products' },
        { name: 'Categories', href: '/categories' },
        { name: 'Popular Items', href: '/popular' },
        { name: 'New Arrivals', href: '/new-arrivals' },
        { name: 'Best Sellers', href: '/best-sellers' },
    ],
    documentation: [
        { name: 'Documentation', href: '/docs' },
        { name: 'Getting Started', href: '/docs/welcome' },
        { name: 'Buyer Guide', href: '/docs/product-types' },
        { name: 'Seller Hub', href: '/docs/become-seller' },
        { name: 'Developer API', href: '/docs/api/overview' },
    ],
    help: [
        { name: 'Help Center', href: '/help' },
        { name: 'Contact Support', href: '/support' },
        { name: 'Refund Policy', href: '/refund-policy' },
        { name: 'FAQs', href: '/faqs' },
    ],
    community: [
        { name: 'Blog', href: '/blog' },
        { name: 'Community Guidelines', href: '/guidelines' },
        { name: 'Success Stories', href: '/success-stories' },
        { name: 'Events', href: '/events' },
    ],
    about: [
        { name: 'About Dev Market', href: '/about' },
        { name: 'Press & Media', href: '/press' },
        { name: 'Terms of Service', href: '/terms' },
        { name: 'Privacy Policy', href: '/privacy' },
    ],
};

const socialLinks = [
    { name: 'Facebook', icon: Facebook, href: '#' },
    { name: 'Twitter', icon: Twitter, href: '#' },
    { name: 'Instagram', icon: Instagram, href: '#' },
    { name: 'Youtube', icon: Youtube, href: '#' },
    { name: 'Linkedin', icon: Linkedin, href: '#' },
];

export function MarketplaceFooter() {
    return (
        <footer className="border-t bg-neutral-900 text-neutral-300">
            {/* Stats Section */}
            <div className="border-b border-neutral-800">
                <div className="container py-8">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                                <ShoppingBag className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-white">
                                    78,304,239
                                </div>
                                <p className="text-sm text-neutral-400">
                                    Items sold
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                                <DollarSign className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-white">
                                    $1,238,770,133
                                </div>
                                <p className="text-sm text-neutral-400">
                                    Community earnings
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                                <ShoppingBag className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-white">
                                    15,000+
                                </div>
                                <p className="text-sm text-neutral-400">
                                    Products
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                                <ShoppingBag className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-white">
                                    8,500+
                                </div>
                                <p className="text-sm text-neutral-400">
                                    Creators
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Footer Content */}
            <div className="container py-12">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-6">
                    {/* Brand Section */}
                    <div className="lg:col-span-1">
                        <Link
                            href="/"
                            className="mb-4 inline-flex items-center gap-2"
                        >
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                                <AppLogoIcon className="h-5 w-5 fill-current text-white" />
                            </div>
                            <span className="text-lg font-semibold text-white">
                                Dev Market
                            </span>
                        </Link>
                        <p className="mb-4 text-sm text-neutral-400">
                            The world's largest marketplace for code scripts,
                            plugins, and digital assets.
                        </p>
                        <div className="flex gap-3">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-800 text-neutral-400 transition-colors hover:bg-neutral-700 hover:text-white"
                                >
                                    <social.icon className="h-4 w-4" />
                                    <span className="sr-only">
                                        {social.name}
                                    </span>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Marketplace Links */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
                            Marketplace
                        </h3>
                        <ul className="space-y-2">
                            {footerLinks.marketplace.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-neutral-400 hover:text-white"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Documentation Links */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
                            Documentation
                        </h3>
                        <ul className="space-y-2">
                            {footerLinks.documentation.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-neutral-400 hover:text-white"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Help Links */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
                            Help
                        </h3>
                        <ul className="space-y-2">
                            {footerLinks.help.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-neutral-400 hover:text-white"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Community Links */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
                            Community
                        </h3>
                        <ul className="space-y-2">
                            {footerLinks.community.map((link) => (
                                <li key={link.name}>
                                    {'external' in link && link.external ? (
                                        <a
                                            href={link.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm text-neutral-400 hover:text-white"
                                        >
                                            {link.name}
                                        </a>
                                    ) : (
                                        <Link
                                            href={link.href}
                                            className="text-sm text-neutral-400 hover:text-white"
                                        >
                                            {link.name}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* About Links */}
                    <div>
                        <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
                            About
                        </h3>
                        <ul className="space-y-2">
                            {footerLinks.about.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-neutral-400 hover:text-white"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-neutral-800">
                <div className="container py-6">
                    <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                        <p className="text-sm text-neutral-400">
                            © {new Date().getFullYear()} DevMarket. All rights
                            reserved.
                        </p>
                        <div className="flex flex-wrap gap-6">
                            <Link
                                href="/sitemap"
                                className="text-sm text-neutral-400 hover:text-white"
                            >
                                Sitemap
                            </Link>
                            <Link
                                href="/cookie-policy"
                                className="text-sm text-neutral-400 hover:text-white"
                            >
                                Cookie Policy
                            </Link>
                            <Link
                                href="/accessibility"
                                className="text-sm text-neutral-400 hover:text-white"
                            >
                                Accessibility
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
