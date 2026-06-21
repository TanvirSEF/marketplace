# Dev Marketplace

A CodeCanyon-like digital marketplace SaaS built with Laravel and React, enabling creators to sell code, scripts, plugins, and digital products.

## Overview

Dev Marketplace is a multi-vendor digital product marketplace where:
- **Buyers** can browse, search, purchase, and download digital products
- **Sellers** can list products, manage inventory, and track earnings
- **Admins** can approve products, manage users, and monitor platform health

### Implementation Status

~95% MVP complete with 254 tests passing. See [GAP-ANALYSIS.md](docs/GAP-ANALYSIS.md) for details.

---

## Tech Stack

### Backend
- **Laravel 12** (PHP 8.2+)
- **Laravel Fortify** - Authentication
- **Laravel Sanctum** - API Token Authentication
- **Stripe** - Payments & Connect for seller payouts
- **MySQL/PostgreSQL** - Database

### Frontend
- **React 19** with TypeScript
- **Inertia.js** - SPA without API complexity
- **shadcn/ui** (new-york style) + Radix UI primitives
- **Tailwind CSS v4** with oklch color space
- **Lucide Icons**
- **Vite 7** - Build tool

### Testing
- **PHPUnit** - Backend tests
- **Vitest + React Testing Library** - Frontend tests

---

## Architecture

### 100% Modular Monolithic

This application follows a strict **Modular Monolithic Architecture** with **Service → Repository → Model** pattern.

```
app/Modules/{ModuleName}/
├── Contracts/            # Repository interfaces
├── Http/
│   ├── Controllers/     # HTTP request handlers
│   └── Requests/        # Form validation
├── Models/              # Eloquent models
├── Providers/           # Module ServiceProvider
├── Repositories/        # Data access layer
├── Services/            # Business logic
└── routes.php          # Module routes
```

#### Architecture Flow

```
Controller → Service → Repository → Model → Database
```

**Rules:**
- Controllers ONLY call Services
- Services ONLY call Repositories
- Repositories ONLY access Models
- No layer bypassing allowed

See [ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed guidelines.

---

## Project Structure

```
dev-marketplace/
├── app/
│   ├── Http/Middleware/     # Shared middleware
│   ├── Modules/             # Feature modules
│   │   ├── Admin/          # Admin console
│   │   ├── Api/            # External API (license, verification)
│   │   ├── Auth/           # Authentication (Fortify)
│   │   ├── Community/      # Blog, Events, Media
│   │   ├── Core/           # Homepage, Dashboard, Docs
│   │   ├── Download/       # Secure file downloads
│   │   ├── Order/          # Cart, Checkout, Payments
│   │   ├── Product/        # Products, Categories
│   │   ├── Review/         # Product reviews
│   │   ├── User/           # Profile, Password, 2FA
│   │   └── Vendor/         # Seller profiles, Payouts
│   └── Providers/
├── bootstrap/
├── config/
├── database/
├── public/
├── resources/
│   ├── css/
│   ├── js/
│   │   ├── actions/        # Wayfinder API actions
│   │   ├── components/     # React components
│   │   │   └── ui/        # shadcn/ui components
│   │   ├── contexts/      # React Context (cart)
│   │   ├── hooks/         # Custom hooks
│   │   ├── layouts/       # Layout components
│   │   ├── lib/           # Utilities
│   │   └── pages/         # Inertia pages
│   └── views/
├── routes/
├── tests/
└── docs/
```

---

## Features

### Buyer Features
- Browse products by category, search, and filters
- Product detail pages with gallery, reviews, and seller info
- Shopping cart with persistent state
- Secure checkout via Stripe
- Download purchased products with signed URLs
- Leave reviews and ratings

### Seller Features
- Seller onboarding with approval workflow
- Seller dashboard with metrics
- Product management (create, edit, version management)
- Sales and earnings tracking
- Payout management via Stripe Connect

### Admin Features
- Admin dashboard with platform metrics
- User management
- Seller approval workflow
- Product moderation queue
- Payout management

### Platform Features
- Role-based access control (admin, seller, buyer)
- Permission-based authorization
- Two-factor authentication
- Email verification
- Platform commission system (configurable, default 30%)
- License activation API for software products

---

## Design System

### UI Components (shadcn/ui)

30+ components available in `resources/js/components/ui/`:
- **Forms:** button, input, textarea, select, checkbox, radio-group, label
- **Layout:** card, separator, sheet, sidebar, tabs
- **Feedback:** alert, badge, progress, skeleton, spinner, tooltip
- **Navigation:** breadcrumb, dropdown-menu, navigation-menu
- **Overlays:** dialog, popover

### Theme

- CSS custom properties for theming
- Dark/light mode support
- Primary accent: Green (`oklch(0.85 0.18 127)`)
- oklch color space for modern color definitions

### State Management

- **Cart State:** React Context with localStorage persistence
- **Theme State:** localStorage + cookie
- **Server State:** Inertia.js page-based data loading

---

## Routing

### Frontend (Inertia.js)

SPA with server-side routing. Pages in `resources/js/pages/` are resolved dynamically.

### Key Routes

| Route | Description |
|-------|-------------|
| `/` | Homepage |
| `/products` | Product catalog |
| `/products/{slug}` | Product detail |
| `/categories` | Category listing |
| `/checkout` | Checkout flow |
| `/orders` | Order history |
| `/seller/dashboard` | Seller dashboard |
| `/admin/dashboard` | Admin dashboard |

### API Routes

| Route | Description |
|-------|-------------|
| `/api/v1/verify-purchase` | Purchase verification |
| `/api/v1/license/activate` | License activation |
| `/api/v1/license/deactivate` | License deactivation |

---

## Installation

### Requirements
- PHP 8.2+
- Node.js 18+
- MySQL 8.0+ or PostgreSQL
- Composer
- npm/bun

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd dev-marketplace

# Install PHP dependencies
composer install

# Install Node dependencies
npm install

# Environment setup
cp .env.example .env
php artisan key:generate

# Database setup
php artisan migrate
php artisan db:seed

# Build assets
npm run build

# Start development server
php artisan serve
```

### Stripe Setup

1. Add Stripe keys to `.env`:
   ```
   STRIPE_KEY=pk_test_...
   STRIPE_SECRET=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

2. Configure Stripe Connect for seller payouts

---

## Testing

### Backend Tests

```bash
php artisan test
# 254 tests, 1171 assertions
```

### Frontend Tests

```bash
npm run test
```

---

## Configuration

### Marketplace Settings (`config/marketplace.php`)

| Setting | Default | Description |
|---------|---------|-------------|
| `commission.rate` | 30 | Platform commission percentage |
| `payouts.minimum_amount` | 50 | Minimum payout amount |
| `payouts.schedule` | monthly | Payout frequency |

---

## Key Files

| File | Purpose |
|------|---------|
| `bootstrap/app.php` | Application bootstrap, middleware, CSRF exemptions |
| `bootstrap/providers.php` | Service provider registration |
| `resources/js/app.tsx` | Frontend entry point |
| `resources/js/ssr.tsx` | SSR entry point |
| `resources/css/app.css` | Tailwind CSS with theme |
| `vite.config.ts` | Vite + Tailwind v4 config |
| `components.json` | shadcn/ui configuration |

---

## Documentation

- [PRD - Product Requirements](docs/DevMarket-saas-prd.md)
- [Architecture Guidelines](docs/ARCHITECTURE.md)
- [Gap Analysis](docs/GAP-ANALYSIS.md)

---

## License

Proprietary - All rights reserved.
