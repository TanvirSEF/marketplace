<?php

namespace Database\Seeders;

use App\Modules\Community\Models\BlogCategory;
use App\Modules\Community\Models\BlogPost;
use App\Modules\Community\Models\BlogTag;
use App\Modules\Community\Models\Event;
use App\Modules\Community\Models\EventCategory;
use App\Modules\Community\Models\MediaCategory;
use App\Modules\Community\Models\SuccessStory;
use App\Modules\User\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CommunitySeeder extends Seeder
{
    /**
     * Seed the application's community content.
     *
     * Order:
     * 1. Blog Categories & Tags
     * 2. Blog Posts
     * 3. Event Categories
     * 4. Events
     * 5. Success Stories
     * 6. Media Categories
     */
    public function run(): void
    {
        $this->command->info('');
        $this->command->info('┌──────────────────────────────────────────────────────────┐');
        $this->command->info('│           Community Content Seeder                       │');
        $this->command->info('└──────────────────────────────────────────────────────────┘');
        $this->command->info('');

        // Get an admin user for author references
        $admin = User::whereHas('roles', function ($query) {
            $query->where('name', 'admin');
        })->first();

        if (!$admin) {
            $admin = User::first();
        }

        // Step 1: Seed Blog Categories
        $this->command->info('[1/6] Seeding blog categories...');
        $blogCategories = $this->seedBlogCategories();

        // Step 2: Seed Blog Tags
        $this->command->info('[2/6] Seeding blog tags...');
        $blogTags = $this->seedBlogTags();

        // Step 3: Seed Blog Posts
        $this->command->info('[3/6] Seeding blog posts...');
        $this->seedBlogPosts($blogCategories, $blogTags, $admin);

        // Step 4: Seed Event Categories & Events
        $this->command->info('[4/6] Seeding events...');
        $eventCategories = $this->seedEventCategories();
        $this->seedEvents($eventCategories);

        // Step 5: Seed Success Stories
        $this->command->info('[5/6] Seeding success stories...');
        $this->seedSuccessStories($admin);

        // Step 6: Seed Media Categories
        $this->command->info('[6/6] Seeding media categories...');
        $this->seedMediaCategories();

        $this->outputSummary();
    }

    /**
     * Seed blog categories.
     */
    protected function seedBlogCategories(): array
    {
        $categories = [
            ['name' => 'Seller Tips', 'slug' => 'seller-tips', 'description' => 'Tips and strategies for sellers', 'color' => '#10b981', 'sort_order' => 1],
            ['name' => 'Development', 'slug' => 'development', 'description' => 'Development tutorials and news', 'color' => '#3b82f6', 'sort_order' => 2],
            ['name' => 'Career', 'slug' => 'career', 'description' => 'Career advice and growth', 'color' => '#8b5cf6', 'sort_order' => 3],
            ['name' => 'Security', 'slug' => 'security', 'description' => 'Security best practices', 'color' => '#ef4444', 'sort_order' => 4],
            ['name' => 'Design', 'slug' => 'design', 'description' => 'Design trends and tutorials', 'color' => '#f59e0b', 'sort_order' => 5],
        ];

        $created = [];
        foreach ($categories as $category) {
            $created[$category['slug']] = BlogCategory::firstOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }

        return $created;
    }

    /**
     * Seed blog tags.
     */
    protected function seedBlogTags(): array
    {
        $tags = [
            'WordPress', 'React', 'Design', 'Marketing', 'SEO',
            'Laravel', 'Mobile', 'SaaS', 'JavaScript', 'TypeScript',
            'Next.js', 'Vue.js', 'Node.js', 'Python', 'E-commerce',
        ];

        $created = [];
        foreach ($tags as $tag) {
            $created[$tag] = BlogTag::firstOrCreate(
                ['slug' => Str::slug($tag)],
                ['name' => $tag]
            );
        }

        return $created;
    }

    /**
     * Seed blog posts.
     */
    protected function seedBlogPosts(array $categories, array $tags, User $author): void
    {
        $posts = [
            [
                'title' => 'Maximizing Your Sales as a Dev Market Seller',
                'slug' => 'maximizing-your-sales-as-a-seller',
                'excerpt' => 'Discover proven strategies to increase your product visibility, optimize your listings, and boost your sales on the marketplace.',
                'content' => '<p>In the competitive world of digital marketplaces, standing out is crucial. This comprehensive guide will walk you through proven strategies to maximize your sales on Dev Market.</p>

<h2>Optimize Your Product Listings</h2>
<p>Your product listing is often the first impression potential customers have of your work. Make it count by:</p>
<ul>
    <li>Writing clear, benefit-focused descriptions</li>
    <li>Using high-quality preview images</li>
    <li>Including detailed documentation</li>
    <li>Adding relevant tags and categories</li>
</ul>

<h2>Price Strategically</h2>
<p>Pricing is both art and science. Consider your target audience, competition, and the value you provide. Don\'t undervalue your work, but remain competitive.</p>

<h2>Build Your Reputation</h2>
<p>Positive reviews and ratings significantly impact sales. Provide excellent customer support, respond promptly to questions, and continuously improve your products based on feedback.</p>

<h2>Leverage Marketing Tools</h2>
<p>Use social media, content marketing, and the platform\'s promotional features to increase visibility. Consider offering limited-time discounts to attract new customers.</p>',
                'featured_image' => 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop',
                'category' => 'seller-tips',
                'tags' => ['Marketing', 'SaaS'],
                'published_at' => '2026-02-10 10:00:00',
                'status' => 'published',
                'is_featured' => true,
                'meta_title' => 'Maximizing Your Sales as a Dev Market Seller - Proven Strategies',
                'meta_description' => 'Learn proven strategies to increase your product visibility, optimize your listings, and boost your sales on Dev Market.',
            ],
            [
                'title' => 'Top 10 React Libraries to Watch in 2026',
                'slug' => 'top-10-react-libraries-2026',
                'excerpt' => 'Stay ahead of the curve with these cutting-edge React libraries that are transforming how developers build modern web applications.',
                'content' => '<p>The React ecosystem continues to evolve at a rapid pace. Here are the top 10 libraries you should be watching this year.</p>

<h2>1. React Server Components</h2>
<p>Server Components represent a paradigm shift in how we build React applications, enabling server-side rendering with interactivity.</p>

<h2>2. TanStack Query</h2>
<p>Formerly React Query, this library has become essential for managing server state in React applications.</p>

<h2>3. Zustand</h2>
<p>A lightweight state management solution that\'s gaining popularity for its simplicity and performance.</p>

<h2>4. React Hook Form</h2>
<p>Performant, flexible, and easy-to-use form validation library.</p>

<h2>5. Framer Motion</h2>
<p>Production-ready animations for React applications.</p>

<p>These libraries represent the cutting edge of React development in 2026.</p>',
                'featured_image' => 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
                'category' => 'development',
                'tags' => ['React', 'JavaScript', 'Next.js'],
                'published_at' => '2026-02-08 14:00:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'title' => 'Building a Successful Freelance Career in 2026',
                'slug' => 'building-a-successful-freelance-career',
                'excerpt' => 'Learn how to transition from part-time freelancing to a thriving full-time business with these actionable insights.',
                'content' => '<p>Freelancing has never been more accessible, but building a sustainable career requires strategy and dedication.</p>

<h2>Start with a Solid Foundation</h2>
<p>Before quitting your day job, build a portfolio, establish a client base, and save an emergency fund.</p>

<h2>Diversify Your Income</h2>
<p>Don\'t rely on a single client or income stream. Consider:</p>
<ul>
    <li>Product sales on marketplaces</li>
    <li>Retainer clients</li>
    <li>Consulting services</li>
    <li>Online courses or tutorials</li>
</ul>

<h2>Build Your Personal Brand</h2>
<p>Your reputation is your most valuable asset. Contribute to open source, write blog posts, and engage with the community.</p>',
                'featured_image' => 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop',
                'category' => 'career',
                'tags' => ['Career', 'Marketing'],
                'published_at' => '2026-02-05 09:00:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'title' => 'WordPress Security Best Practices for 2026',
                'slug' => 'wordpress-security-best-practices',
                'excerpt' => 'Protect your WordPress sites with these essential security measures every developer and site owner should implement.',
                'content' => '<p>Security should never be an afterthought. Here are the best practices to keep your WordPress sites safe.</p>

<h2>Keep Everything Updated</h2>
<p>Always update WordPress core, themes, and plugins to their latest versions.</p>

<h2>Use Strong Authentication</h2>
<p>Implement two-factor authentication and use strong, unique passwords.</p>

<h2>Secure Hosting</h2>
<p>Choose a hosting provider that takes security seriously with SSL certificates, firewalls, and regular backups.</p>

<h2>Limit Login Attempts</h2>
<p>Prevent brute force attacks by limiting login attempts and implementing IP blocking.</p>',
                'featured_image' => 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=400&fit=crop',
                'category' => 'security',
                'tags' => ['WordPress', 'Security'],
                'published_at' => '2026-02-01 11:00:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'title' => 'Design Trends Shaping Digital Products in 2026',
                'slug' => 'design-trends-shaping-2026',
                'excerpt' => 'From neomorphism to AI-assisted design, explore the trends that are defining the visual landscape of modern digital products.',
                'content' => '<p>Design is constantly evolving. Here are the key trends you need to know about this year.</p>

<h2>AI-Assisted Design</h2>
<p>AI tools are transforming how designers work, from generating layouts to creating custom illustrations.</p>

<h2>Minimalism with Personality</h2>
<p>Clean, minimal interfaces that still convey brand personality through thoughtful typography and micro-interactions.</p>

<h2>Dark Mode First</h2>
<p>With more users preferring dark interfaces, designing for dark mode has become a priority.</p>

<h2>3D Elements</h2>
<p>Subtle 3D elements and depth are adding visual interest to otherwise flat designs.</p>',
                'featured_image' => 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=400&fit=crop',
                'category' => 'design',
                'tags' => ['Design', 'Mobile'],
                'published_at' => '2026-01-28 15:00:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'title' => 'Monetizing Your Open Source Projects',
                'slug' => 'monetizing-your-open-source-projects',
                'excerpt' => 'Turn your passion projects into sustainable income streams with these proven monetization strategies for open source developers.',
                'content' => '<p>Open source doesn\'t have to mean free. Learn how to build sustainable income from your projects.</p>

<h2>Dual Licensing</h2>
<p>Offer your project under both an open source license and a commercial license for enterprise users.</p>

<h2>Premium Features</h2>
<p>Keep the core open source while offering premium features, support, or hosting as paid options.</p>

<h2>Sponsorship & Donations</h2>
<p>Platforms like GitHub Sponsors and Open Collective make it easy for users to support your work.</p>

<h2>Marketplace Sales</h2>
<p>Sell your open source-based products on marketplaces like Dev Market to reach a wider audience.</p>',
                'featured_image' => 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop',
                'category' => 'development',
                'tags' => ['Development', 'SaaS'],
                'published_at' => '2026-01-25 10:00:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'title' => 'Customer Support That Sells: A Seller\'s Guide',
                'slug' => 'customer-support-that-sells',
                'excerpt' => 'Learn how exceptional customer support can become your most powerful marketing tool and drive repeat sales.',
                'content' => '<p>Great support isn\'t just about solving problems—it\'s about building relationships that drive sales.</p>

<h2>Respond Quickly</h2>
<p>Fast response times show customers you value their time and business.</p>

<h2>Go Above and Beyond</h2>
<p>Sometimes, exceeding expectations with extra help or resources turns customers into advocates.</p>

<h2>Document Everything</h2>
<p>Create comprehensive documentation and FAQs to reduce support requests and improve customer satisfaction.</p>

<h2>Learn from Feedback</h2>
<p>Use customer feedback to improve your products and identify new opportunities.</p>',
                'featured_image' => 'https://images.unsplash.com/photo-1556745757-8d76bdb6984b?w=800&h=400&fit=crop',
                'category' => 'seller-tips',
                'tags' => ['Marketing', 'E-commerce'],
                'published_at' => '2026-01-20 12:00:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'title' => 'Essential AI Tools Every Developer Should Know',
                'slug' => 'ai-tools-for-developers',
                'excerpt' => 'Discover how AI-powered tools can supercharge your development workflow and help you ship better code faster.',
                'content' => '<p>AI is transforming how we write code. Here are the essential tools you should add to your workflow.</p>

<h2>Code Completion & Generation</h2>
<p>AI-powered code completion tools can significantly speed up your development process.</p>

<h2>Code Review & Quality</h2>
<p>AI tools can help identify bugs, security vulnerabilities, and code quality issues before they become problems.</p>

<h2>Documentation Generation</h2>
<p>Automatically generate documentation from your code with AI assistance.</p>

<h2>Testing Assistance</h2>
<p>AI can help generate test cases and identify edge cases you might have missed.</p>',
                'featured_image' => 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
                'category' => 'development',
                'tags' => ['Development', 'JavaScript', 'Python'],
                'published_at' => '2026-01-15 09:00:00',
                'status' => 'published',
                'is_featured' => false,
            ],
        ];

        foreach ($posts as $postData) {
            $categorySlug = $postData['category'];
            $postTags = $postData['tags'] ?? [];
            unset($postData['category'], $postData['tags']);

            $postData['category_id'] = $categories[$categorySlug]->id;
            $postData['author_id'] = $author->id;

            $post = BlogPost::firstOrCreate(
                ['slug' => $postData['slug']],
                $postData
            );

            // Attach tags only if newly created
            if ($post->wasRecentlyCreated) {
                $tagIds = [];
                foreach ($postTags as $tagName) {
                    if (isset($tags[$tagName])) {
                        $tagIds[] = $tags[$tagName]->id;
                    }
                }
                $post->tags()->attach($tagIds);
            }
        }
    }

    /**
     * Seed event categories.
     */
    protected function seedEventCategories(): array
    {
        $categories = [
            ['name' => 'Conference', 'slug' => 'conference', 'color' => '#8b5cf6', 'is_active' => true],
            ['name' => 'Webinar', 'slug' => 'webinar', 'color' => '#3b82f6', 'is_active' => true],
            ['name' => 'Workshop', 'slug' => 'workshop', 'color' => '#10b981', 'is_active' => true],
            ['name' => 'Meetup', 'slug' => 'meetup', 'color' => '#f59e0b', 'is_active' => true],
        ];

        $created = [];
        foreach ($categories as $category) {
            $created[$category['slug']] = EventCategory::firstOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }

        return $created;
    }

    /**
     * Seed events.
     */
    protected function seedEvents(array $categories): void
    {
        $events = [
            // Upcoming Events
            [
                'title' => 'Dev Market Seller Summit 2026',
                'slug' => 'dev-market-seller-summit-2026',
                'description' => 'Join us for our annual seller conference featuring keynote speakers, workshops, and networking opportunities. Learn from top sellers and industry experts.',
                'content' => '<p>The Dev Market Seller Summit is our flagship annual event bringing together sellers from around the world.</p><h2>What to Expect</h2><ul><li>Keynote presentations from industry leaders</li><li>Hands-on workshops</li><li>Networking opportunities</li><li>Product demos and showcases</li></ul>',
                'category_id' => $categories['conference']->id,
                'event_type' => 'conference',
                'location_type' => 'hybrid',
                'location' => 'San Francisco, CA & Virtual',
                'virtual_link' => 'https://zoom.us/km-summit-2026',
                'starts_at' => '2026-03-15 09:00:00',
                'ends_at' => '2026-03-17 18:00:00',
                'timezone' => 'America/Los_Angeles',
                'registration_link' => '#register',
                'max_attendees' => 5000,
                'registered_count' => 2500,
                'featured_image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop',
                'status' => 'published',
                'is_featured' => true,
            ],
            [
                'title' => 'WordPress Development Masterclass',
                'slug' => 'wordpress-development-masterclass',
                'description' => 'Deep dive into modern WordPress development techniques, block themes, and the latest Gutenberg features. Perfect for theme and plugin developers.',
                'content' => '<p>Master modern WordPress development in this comprehensive webinar.</p><h2>Topics Covered</h2><ul><li>Block theme development</li><li>Gutenberg extensibility</li><li>REST API integration</li><li>Performance optimization</li></ul>',
                'category_id' => $categories['webinar']->id,
                'event_type' => 'webinar',
                'location_type' => 'virtual',
                'location' => 'Online',
                'virtual_link' => 'https://zoom.us/wp-masterclass',
                'starts_at' => '2026-02-25 14:00:00',
                'ends_at' => '2026-02-25 16:00:00',
                'timezone' => 'UTC',
                'registration_link' => '#register',
                'max_attendees' => 1000,
                'registered_count' => 850,
                'featured_image' => 'https://images.unsplash.com/photo-1599507593499-a3f7d7d97663?w=800&h=400&fit=crop',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'title' => 'React & Next.js Workshop',
                'slug' => 'react-nextjs-workshop',
                'description' => 'Hands-on workshop covering advanced React patterns, server components, and building production-ready applications with Next.js 15.',
                'content' => '<p>Join us for an intensive hands-on workshop on React and Next.js.</p><h2>Workshop Agenda</h2><ul><li>React Server Components deep dive</li><li>Next.js 15 features</li><li>Data fetching strategies</li><li>Deployment best practices</li></ul>',
                'category_id' => $categories['workshop']->id,
                'event_type' => 'workshop',
                'location_type' => 'virtual',
                'location' => 'Online',
                'virtual_link' => 'https://zoom.us/react-workshop',
                'starts_at' => '2026-03-05 10:00:00',
                'ends_at' => '2026-03-05 17:00:00',
                'timezone' => 'UTC',
                'registration_link' => '#register',
                'max_attendees' => 500,
                'registered_count' => 420,
                'featured_image' => 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'title' => 'Design Systems Meetup',
                'slug' => 'design-systems-meetup',
                'description' => 'Connect with other designers and developers to discuss building and maintaining scalable design systems. Case studies from leading companies.',
                'content' => '<p>A casual meetup for designers and developers passionate about design systems.</p><h2>Agenda</h2><ul><li>Case study presentations</li><li>Round-table discussions</li><li>Networking session</li></ul>',
                'category_id' => $categories['meetup']->id,
                'event_type' => 'meetup',
                'location_type' => 'in_person',
                'location' => 'New York, NY',
                'virtual_link' => null,
                'starts_at' => '2026-02-28 18:00:00',
                'ends_at' => '2026-02-28 21:00:00',
                'timezone' => 'America/New_York',
                'registration_link' => '#register',
                'max_attendees' => 150,
                'registered_count' => 120,
                'featured_image' => 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop',
                'status' => 'published',
                'is_featured' => false,
            ],
            // Past Events
            [
                'title' => 'Building SaaS Products That Sell',
                'slug' => 'building-saas-products-that-sell',
                'description' => 'Learn the fundamentals of building and launching successful SaaS products.',
                'content' => '<p>A comprehensive webinar on SaaS product development.</p>',
                'category_id' => $categories['webinar']->id,
                'event_type' => 'webinar',
                'location_type' => 'virtual',
                'location' => 'Online',
                'virtual_link' => null,
                'starts_at' => '2026-01-20 14:00:00',
                'ends_at' => '2026-01-20 15:30:00',
                'timezone' => 'UTC',
                'registration_link' => null,
                'max_attendees' => null,
                'registered_count' => 1200,
                'featured_image' => 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=400&fit=crop',
                'status' => 'completed',
                'is_featured' => false,
            ],
            [
                'title' => 'Laravel Ecosystem Deep Dive',
                'slug' => 'laravel-ecosystem-deep-dive',
                'description' => 'Exploring the latest tools and packages in the Laravel ecosystem.',
                'content' => '<p>An in-depth look at the Laravel ecosystem.</p>',
                'category_id' => $categories['workshop']->id,
                'event_type' => 'workshop',
                'location_type' => 'virtual',
                'location' => 'Online',
                'virtual_link' => null,
                'starts_at' => '2026-01-15 10:00:00',
                'ends_at' => '2026-01-15 14:00:00',
                'timezone' => 'UTC',
                'registration_link' => null,
                'max_attendees' => null,
                'registered_count' => 680,
                'featured_image' => 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=400&fit=crop',
                'status' => 'completed',
                'is_featured' => false,
            ],
        ];

        foreach ($events as $eventData) {
            Event::firstOrCreate(
                ['slug' => $eventData['slug']],
                $eventData
            );
        }
    }

    /**
     * Seed success stories.
     */
    protected function seedSuccessStories(User $admin): void
    {
        $stories = [
            [
                'seller_name' => 'Jennifer Martinez',
                'seller_avatar' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
                'seller_company' => 'WP Theme Studio',
                'location' => 'Barcelona, Spain',
                'role' => 'WordPress Theme Developer',
                'title' => 'WordPress Theme Developer',
                'story_content' => 'I started creating WordPress themes as a side project while working full-time. Within three years, I was able to quit my job and focus entirely on my theme business. Dev Market provided the platform and audience I needed to turn my passion into a thriving career.',
                'quote' => 'The community here is incredible. Other sellers helped me improve my products, and the support team was always there when I needed them.',
                'earnings_amount' => 2400000.00,
                'earnings_period' => '3 years',
                'time_to_success' => '3 years',
                'products_sold' => 48500,
                'products_count' => 12,
                'total_sales' => 48500,
                'featured_image' => null,
                'status' => 'approved',
                'is_featured' => true,
                'sort_order' => 1,
                'approved_by' => $admin->id,
                'approved_at' => now(),
            ],
            [
                'seller_name' => 'Ahmed Hassan',
                'seller_avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
                'seller_company' => 'Mobile First Labs',
                'location' => 'Cairo, Egypt',
                'role' => 'Mobile App Developer',
                'title' => 'Mobile App Developer',
                'story_content' => 'Coming from a small town, I never imagined I could reach a global audience. My React Native templates now help developers around the world build better mobile apps faster. The income has completely changed my life and my family\'s future.',
                'quote' => 'Dev Market gave me access to customers I could never have reached on my own.',
                'earnings_amount' => 890000.00,
                'earnings_period' => '2 years',
                'time_to_success' => '2 years',
                'products_sold' => 22100,
                'products_count' => 8,
                'total_sales' => 22100,
                'featured_image' => null,
                'status' => 'approved',
                'is_featured' => false,
                'sort_order' => 2,
                'approved_by' => $admin->id,
                'approved_at' => now(),
            ],
            [
                'seller_name' => 'Yuki Tanaka',
                'seller_avatar' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
                'seller_company' => 'Design Systems Co',
                'location' => 'Tokyo, Japan',
                'role' => 'UI/UX Designer',
                'title' => 'UI/UX Designer',
                'story_content' => 'I began by selling simple icon sets and gradually expanded into complete design systems. The feedback from the community helped me refine my skills and create products that truly solve problems for designers and developers.',
                'quote' => 'Every piece of feedback from customers helped me grow as a designer and entrepreneur.',
                'earnings_amount' => 1200000.00,
                'earnings_period' => '4 years',
                'time_to_success' => '4 years',
                'products_sold' => 67300,
                'products_count' => 24,
                'total_sales' => 67300,
                'featured_image' => null,
                'status' => 'approved',
                'is_featured' => false,
                'sort_order' => 3,
                'approved_by' => $admin->id,
                'approved_at' => now(),
            ],
            [
                'seller_name' => 'Maria Silva',
                'seller_avatar' => 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
                'seller_company' => 'Full Stack Solutions',
                'location' => 'São Paulo, Brazil',
                'role' => 'Full-Stack Developer',
                'title' => 'Full-Stack Developer',
                'story_content' => 'After being laid off from my tech job, I decided to try selling my side projects. What started as a way to pay bills became a seven-figure business. I now employ a small team and we\'re building tools used by thousands of developers.',
                'quote' => 'Getting laid off was the best thing that happened to my career. Dev Market gave me the platform to prove myself.',
                'earnings_amount' => 1800000.00,
                'earnings_period' => '3.5 years',
                'time_to_success' => '3.5 years',
                'products_sold' => 38900,
                'products_count' => 15,
                'total_sales' => 38900,
                'featured_image' => null,
                'status' => 'approved',
                'is_featured' => false,
                'sort_order' => 4,
                'approved_by' => $admin->id,
                'approved_at' => now(),
            ],
            [
                'seller_name' => 'James Wilson',
                'seller_avatar' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
                'seller_company' => 'E-commerce Plugins Ltd',
                'location' => 'London, UK',
                'role' => 'E-commerce Specialist',
                'title' => 'E-commerce Specialist',
                'story_content' => 'I saw a gap in the market for high-quality e-commerce plugins. By focusing on solving real problems for online store owners, I built a suite of products that generate passive income while I sleep. The freedom this provides is priceless.',
                'quote' => 'Focus on solving real problems, and the money will follow. Dev Market connected me with customers who needed exactly what I was building.',
                'earnings_amount' => 3100000.00,
                'earnings_period' => '5 years',
                'time_to_success' => '5 years',
                'products_sold' => 52400,
                'products_count' => 6,
                'total_sales' => 52400,
                'featured_image' => null,
                'status' => 'approved',
                'is_featured' => false,
                'sort_order' => 5,
                'approved_by' => $admin->id,
                'approved_at' => now(),
            ],
            [
                'seller_name' => 'Priya Sharma',
                'seller_avatar' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
                'seller_company' => 'Laravel Artisans',
                'location' => 'Mumbai, India',
                'role' => 'Laravel Developer',
                'title' => 'Laravel Developer',
                'story_content' => 'As a self-taught developer from a non-tech background, I faced many challenges. But the Dev Market community welcomed me and helped me improve my code quality. My Laravel packages now power thousands of applications worldwide.',
                'quote' => 'The community doesn\'t care about your background—only the quality of your work. That\'s what I love about this platform.',
                'earnings_amount' => 750000.00,
                'earnings_period' => '2.5 years',
                'time_to_success' => '2.5 years',
                'products_sold' => 15600,
                'products_count' => 10,
                'total_sales' => 15600,
                'featured_image' => null,
                'status' => 'approved',
                'is_featured' => false,
                'sort_order' => 6,
                'approved_by' => $admin->id,
                'approved_at' => now(),
            ],
        ];

        foreach ($stories as $storyData) {
            // Set seller_id to null since these are standalone stories
            $storyData['seller_id'] = null;

            // Use seller_name as unique identifier
            SuccessStory::firstOrCreate(
                ['seller_name' => $storyData['seller_name'], 'seller_id' => null],
                $storyData
            );
        }
    }

    /**
     * Seed media categories.
     */
    protected function seedMediaCategories(): void
    {
        $categories = [
            [
                'name' => 'Product Images',
                'slug' => 'product-images',
                'description' => 'Product showcase and gallery images for marketplace listings',
                'color' => '#3b82f6',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'name' => 'Blog Media',
                'slug' => 'blog-media',
                'description' => 'Featured images and content media for blog posts',
                'color' => '#10b981',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'name' => 'Event Media',
                'slug' => 'event-media',
                'description' => 'Images and promotional materials for events',
                'color' => '#8b5cf6',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'name' => 'Success Stories',
                'slug' => 'success-stories',
                'description' => 'Seller photos and success story media',
                'color' => '#f59e0b',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'name' => 'Documentation',
                'slug' => 'documentation',
                'description' => 'User guides, manuals, and technical documentation',
                'color' => '#6366f1',
                'sort_order' => 5,
                'is_active' => true,
            ],
            [
                'name' => 'Marketing',
                'slug' => 'marketing',
                'description' => 'Banners, promotional graphics, and marketing materials',
                'color' => '#ec4899',
                'sort_order' => 6,
                'is_active' => true,
            ],
            [
                'name' => 'User Avatars',
                'slug' => 'user-avatars',
                'description' => 'Profile pictures and avatar images',
                'color' => '#14b8a6',
                'sort_order' => 7,
                'is_active' => true,
            ],
            [
                'name' => 'Brand Assets',
                'slug' => 'brand-assets',
                'description' => 'Logos, brand guidelines, and company assets',
                'color' => '#f97316',
                'sort_order' => 8,
                'is_active' => true,
            ],
            [
                'name' => 'Video Content',
                'slug' => 'video-content',
                'description' => 'Tutorial videos, demos, and promotional video files',
                'color' => '#ef4444',
                'sort_order' => 9,
                'is_active' => true,
            ],
            [
                'name' => 'Downloads',
                'slug' => 'downloads',
                'description' => 'Downloadable files, templates, and resources',
                'color' => '#64748b',
                'sort_order' => 10,
                'is_active' => true,
            ],
        ];

        foreach ($categories as $category) {
            MediaCategory::firstOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }
    }

    /**
     * Output a summary of the seeding process.
     */
    protected function outputSummary(): void
    {
        $this->command->info('');
        $this->command->info('┌──────────────────────────────────────────────────────────┐');
        $this->command->info('│         Community Content Seeding Complete!             │');
        $this->command->info('└──────────────────────────────────────────────────────────┘');
        $this->command->info('');
        $this->command->info('┌─ Seeded Content ─────────────────────────────────────────┐');
        $this->command->info('│                                                          │');
        $this->command->info('│  Blog Categories: 5                                      │');
        $this->command->info('│  Blog Tags: 15                                           │');
        $this->command->info('│  Blog Posts: 8                                           │');
        $this->command->info('│  Event Categories: 4                                     │');
        $this->command->info('│  Events: 6 (4 upcoming, 2 past)                          │');
        $this->command->info('│  Success Stories: 6                                      │');
        $this->command->info('│  Media Categories: 10                                    │');
        $this->command->info('│                                                          │');
        $this->command->info('└──────────────────────────────────────────────────────────┘');
        $this->command->info('');
    }
}
