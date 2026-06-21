<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Inertia\Response;

class PressController extends Controller
{
    /**
     * Get all press releases (shared data source).
     */
    public static function getPressReleases(): array
    {
        return [
            [
                'id' => 1,
                'title' => 'Dev Market Surpasses $1 Billion in Creator Earnings',
                'date' => '2024-01-15',
                'excerpt' => 'Milestone achievement demonstrates the platform\'s commitment to empowering digital creators worldwide.',
                'category' => 'Company News',
                'featured' => true,
                'content' => '
                    <p>San Francisco, CA – January 15, 2024 – Dev Market, the world\'s leading digital marketplace for code scripts and plugins, today announced a major milestone: creators on the platform have collectively earned over $1 billion.</p>

                    <p>This achievement marks a significant moment in the company\'s history and demonstrates the platform\'s commitment to empowering digital creators worldwide. Since its founding in 2018, Dev Market has grown to serve over 500,000 customers across 180+ countries.</p>

                    <h2>Key Highlights</h2>
                    <ul>
                        <li>Over 8,500 active creators earning income on the platform</li>
                        <li>78 million+ items sold to date</li>
                        <li>Average creator earnings increased by 35% year-over-year</li>
                        <li>Top earners making over $1 million annually</li>
                    </ul>

                    <p>"Reaching $1 billion in creator earnings is a testament to the incredible talent and dedication of our community," said Sarah Chen, CEO and Co-Founder of Dev Market. "We built this platform to help creators monetize their skills, and seeing so many people build sustainable businesses is incredibly rewarding."</p>

                    <p>The milestone comes as the company continues to invest in new features and tools to help creators succeed, including advanced analytics, improved discovery features, and expanded payment options.</p>

                    <h2>About Dev Market</h2>
                    <p>Dev Market is the world\'s largest marketplace for code scripts, plugins, and digital assets. Founded in 2018, the platform connects talented creators with millions of developers and businesses worldwide.</p>
                ',
            ],
            [
                'id' => 2,
                'title' => 'Dev Market Launches AI-Powered Product Discovery',
                'date' => '2024-01-08',
                'excerpt' => 'New machine learning features help customers find the perfect digital products faster than ever.',
                'category' => 'Product News',
                'featured' => true,
                'content' => '
                    <p>San Francisco, CA – January 8, 2024 – Dev Market today announced the launch of AI-powered product discovery, a new set of machine learning features designed to help customers find the perfect digital products faster than ever.</p>

                    <p>The new features leverage advanced natural language processing and collaborative filtering to provide personalized recommendations based on user behavior, preferences, and purchase history.</p>

                    <h2>New Features Include</h2>
                    <ul>
                        <li><strong>Smart Search:</strong> Natural language queries that understand intent</li>
                        <li><strong>Personalized Recommendations:</strong> AI-curated suggestions based on browsing history</li>
                        <li><strong>Similar Products:</strong> Discover alternatives and complementary items</li>
                        <li><strong>Trend Analysis:</strong> Real-time insights into popular products</li>
                    </ul>

                    <p>"Our goal is to make it as easy as possible for developers to find exactly what they need," said Marcus Rodriguez, CTO and Co-Founder. "With AI-powered discovery, we\'re reducing search time by an average of 60%."</p>

                    <p>The AI features are now available to all users at no additional cost. The company plans to expand these capabilities in the coming months with more advanced personalization options.</p>
                ',
            ],
            [
                'id' => 3,
                'title' => 'Dev Market Expands to 180+ Countries',
                'date' => '2023-12-20',
                'excerpt' => 'Global expansion brings digital marketplace to creators and developers in new markets across Asia and Africa.',
                'category' => 'Company News',
                'featured' => false,
                'content' => '
                    <p>San Francisco, CA – December 20, 2023 – Dev Market today announced its expansion to over 180 countries, bringing its digital marketplace to creators and developers in new markets across Asia, Africa, and Latin America.</p>

                    <p>This expansion includes support for local payment methods, multi-currency pricing, and localized customer support in key regions.</p>

                    <h2>Expansion Highlights</h2>
                    <ul>
                        <li>New payment options including local bank transfers and mobile wallets</li>
                        <li>Support for 25+ currencies with local pricing</li>
                        <li>Customer support in 12 languages</li>
                        <li>Region-specific product collections</li>
                    </ul>

                    <p>"Our mission is to empower creators worldwide, and this expansion brings us closer to that goal," said Sarah Chen, CEO. "We\'re excited to welcome creators from new regions to our community."</p>
                ',
            ],
            [
                'id' => 4,
                'title' => 'Record-Breaking Black Friday Sales for Third Consecutive Year',
                'date' => '2023-11-28',
                'excerpt' => 'Platform sees 45% increase in sales volume compared to previous year\'s event.',
                'category' => 'Company News',
                'featured' => false,
                'content' => '
                    <p>San Francisco, CA – November 28, 2023 – Dev Market today reported record-breaking Black Friday sales, marking the third consecutive year of growth for the annual event.</p>

                    <p>The platform saw a 45% increase in sales volume compared to the previous year, with over 500,000 transactions processed during the promotional period.</p>

                    <h2>Black Friday by the Numbers</h2>
                    <ul>
                        <li>45% increase in total sales volume</li>
                        <li>500,000+ transactions processed</li>
                        <li>2,000+ new creators joined the platform</li>
                        <li>Peak traffic: 10x normal levels</li>
                    </ul>

                    <p>"Our community continues to amaze us," said Emily Watson, Head of Community. "The success of Black Friday reflects the incredible quality of products our creators offer."</p>
                ',
            ],
            [
                'id' => 5,
                'title' => 'New Seller Analytics Dashboard Released',
                'date' => '2023-11-15',
                'excerpt' => 'Enhanced analytics tools provide sellers with deeper insights into their business performance.',
                'category' => 'Product News',
                'featured' => false,
                'content' => '
                    <p>San Francisco, CA – November 15, 2023 – Dev Market today released a completely redesigned Seller Analytics Dashboard, providing creators with deeper insights into their business performance.</p>

                    <p>The new dashboard offers real-time data visualization, advanced filtering options, and exportable reports to help sellers make data-driven decisions.</p>

                    <h2>New Dashboard Features</h2>
                    <ul>
                        <li>Real-time sales and revenue tracking</li>
                        <li>Customer demographics and geographic distribution</li>
                        <li>Product performance comparisons</li>
                        <li>Trend analysis and forecasting</li>
                        <li>Custom report builder</li>
                    </ul>

                    <p>"Understanding your business is key to growth," said David Kim, Head of Product. "Our new analytics tools give creators the insights they need to optimize their offerings and increase sales."</p>
                ',
            ],
            [
                'id' => 6,
                'title' => 'Dev Market Named Best Digital Marketplace 2023',
                'date' => '2023-10-30',
                'excerpt' => 'Industry recognition highlights platform\'s commitment to quality and creator success.',
                'category' => 'Awards',
                'featured' => false,
                'content' => '
                    <p>San Francisco, CA – October 30, 2023 – Dev Market has been named the Best Digital Marketplace 2023 at the annual Tech Excellence Awards, recognizing the platform\'s commitment to quality and creator success.</p>

                    <p>The award highlights Dev Market\'s innovative approach to digital commerce, including its rigorous quality review process, fair pricing model, and comprehensive creator support.</p>

                    <h2>Award Criteria</h2>
                    <ul>
                        <li>Platform innovation and user experience</li>
                        <li>Creator satisfaction and success rates</li>
                        <li>Product quality and curation</li>
                        <li>Customer support excellence</li>
                        <li>Community engagement</li>
                    </ul>

                    <p>"This award is a testament to the hard work of our team and the incredible community we\'ve built," said Sarah Chen, CEO. "We\'re honored to be recognized for our commitment to excellence."</p>
                ',
            ],
        ];
    }

    /**
     * Display the press & media page.
     */
    public function index(): Response
    {
        $pressReleases = collect(self::getPressReleases())
            ->map(fn (array $release) => Arr::except($release, 'content'))
            ->all();

        $mediaAssets = [
            [
                'type' => 'logo',
                'name' => 'Dev Market Logo Pack',
                'description' => 'Official logos in various formats and sizes',
                'formats' => ['SVG', 'PNG', 'EPS'],
                'downloadUrl' => '/press/dev-logo-pack.zip',
            ],
            [
                'type' => 'brand',
                'name' => 'Brand Guidelines',
                'description' => 'Official brand colors, typography, and usage guidelines',
                'formats' => ['PDF'],
                'downloadUrl' => '/press/brand-guidelines.pdf',
            ],
            [
                'type' => 'images',
                'name' => 'Press Image Library',
                'description' => 'High-resolution product screenshots and team photos',
                'formats' => ['JPG', 'PNG'],
                'downloadUrl' => '/press/image-library.zip',
            ],
            [
                'type' => 'icons',
                'name' => 'Icon Set',
                'description' => 'Official app icons and favicons',
                'formats' => ['SVG', 'PNG', 'ICO'],
                'downloadUrl' => '/press/icon-set.zip',
            ],
        ];

        $companyFacts = [
            ['label' => 'Founded', 'value' => '2018'],
            ['label' => 'Headquarters', 'value' => 'San Francisco, CA'],
            ['label' => 'Products', 'value' => '15,000+'],
            ['label' => 'Creators', 'value' => '8,500+'],
            ['label' => 'Customers', 'value' => '500,000+'],
            ['label' => 'Countries', 'value' => '180+'],
            ['label' => 'Items Sold', 'value' => '78M+'],
            ['label' => 'Creator Earnings', 'value' => '$1.2B+'],
        ];

        $mediaContact = [
            'name' => 'Press & Media Inquiries',
            'email' => 'press@devmarket.com',
            'phone' => '+1 (555) 123-4567',
        ];

        return Inertia::render('press', [
            'pressReleases' => $pressReleases,
            'mediaAssets' => $mediaAssets,
            'companyFacts' => $companyFacts,
            'mediaContact' => $mediaContact,
        ]);
    }

    /**
     * Display a single press release.
     */
    public function show(int $id): Response
    {
        $pressRelease = collect(self::getPressReleases())->firstWhere('id', $id);

        if (!$pressRelease) {
            abort(404, 'Press release not found');
        }

        return Inertia::render('press/show', [
            'pressRelease' => $pressRelease,
        ]);
    }
}
