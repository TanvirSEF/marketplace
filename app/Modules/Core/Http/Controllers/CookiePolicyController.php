<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class CookiePolicyController extends Controller
{
    /**
     * Display the cookie policy page.
     */
    public function index(): Response
    {
        $lastUpdated = 'April 4, 2026';

        $sections = [
            [
                'id' => 'introduction',
                'title' => '1. Introduction',
                'content' => 'Dev Market Inc. ("we," "our," or "us") uses cookies and similar technologies on our website and platform. This Cookie Policy explains what cookies are, how we use them, and how you can manage your preferences. By continuing to use our Platform, you consent to the use of cookies as described in this policy.',
            ],
            [
                'id' => 'what-are-cookies',
                'title' => '2. What Are Cookies',
                'content' => 'Cookies are small text files stored on your device (computer, tablet, or mobile) when you visit a website. They are widely used to make websites work more efficiently, provide a better browsing experience, and supply information to the site owners. Cookies can be "persistent" (remaining on your device until they expire or you delete them) or "session" cookies (deleted when you close your browser).',
            ],
            [
                'id' => 'types-of-cookies',
                'title' => '3. Types of Cookies We Use',
                'subsections' => [
                    [
                        'subtitle' => '3.1 Essential Cookies',
                        'content' => 'These cookies are strictly necessary for the operation of our Platform. They enable core functionality such as security, network management, account authentication, and shopping cart functionality. You cannot opt out of these cookies as the Platform cannot function properly without them.',
                    ],
                    [
                        'subtitle' => '3.2 Analytics Cookies',
                        'content' => 'These cookies collect information about how visitors use our Platform, such as which pages are visited most often, how users navigate between pages, and whether error messages are encountered. All data collected by these cookies is aggregated and anonymous. We use this information to improve our Platform\'s performance and user experience.',
                    ],
                    [
                        'subtitle' => '3.3 Functionality Cookies',
                        'content' => 'These cookies allow the Platform to remember choices you make (such as your username, language, or region) and provide enhanced, personalized features. They may also be used to remember changes you have made to text size, fonts, and other customizable elements of the Platform.',
                    ],
                    [
                        'subtitle' => '3.4 Marketing and Advertising Cookies',
                        'content' => 'These cookies are used to deliver advertisements that are relevant to you and your interests. They also help limit the number of times you see an advertisement and measure the effectiveness of advertising campaigns. These cookies are usually placed by advertising networks with our permission and track your browsing activity across different websites.',
                    ],
                ],
            ],
            [
                'id' => 'how-we-use-cookies',
                'title' => '4. How We Use Cookies',
                'content' => 'We use cookies for the following purposes: To authenticate your identity and maintain your logged-in session. To remember your preferences and settings. To analyze Platform traffic and usage patterns. To deliver personalized content and recommendations. To support our marketing and promotional efforts. To detect and prevent fraud, abuse, and security issues. To measure the effectiveness of our services and improve performance.',
            ],
            [
                'id' => 'third-party-cookies',
                'title' => '5. Third-Party Cookies',
                'content' => 'In addition to our own cookies, we may use cookies from trusted third-party services. These include: Analytics providers (such as Google Analytics) to help us understand Platform usage. Payment processors (such as Stripe, PayPal) for secure transaction processing. Social media platforms for sharing and integration features. Advertising networks for delivering relevant advertisements. We do not control these third-party cookies and recommend reviewing their respective privacy and cookie policies.',
            ],
            [
                'id' => 'managing-cookies',
                'title' => '6. Managing Your Cookie Preferences',
                'subsections' => [
                    [
                        'subtitle' => '6.1 Browser Settings',
                        'content' => 'You can manage or delete cookies through your browser settings. Most browsers allow you to: View what cookies are stored on your device. Delete some or all cookies. Block cookies from specific sites or all sites. Block third-party cookies. Delete all cookies when you close your browser. Please note that removing or blocking cookies may impact your user experience and some parts of our Platform may no longer be fully accessible.',
                    ],
                    [
                        'subtitle' => '6.2 Opt-Out Tools',
                        'content' => 'You can opt out of interest-based advertising from participating companies through: The Network Advertising Initiative opt-out page (networkadvertising.org/choices). The Digital Advertising Alliance opt-out page (optout.aboutads.info). The European Interactive Digital Advertising Alliance (youronlinechoices.eu). Google Ads Settings (adssettings.google.com).',
                    ],
                    [
                        'subtitle' => '6.3 Do Not Track',
                        'content' => 'Some browsers offer a "Do Not Track" (DNT) feature. Our Platform currently does not respond to DNT signals, but we continue to review industry standards and may implement DNT support in the future.',
                    ],
                ],
            ],
            [
                'id' => 'cookie-duration',
                'title' => '7. Cookie Duration',
                'content' => 'The duration for which cookies are stored on your device varies: Session cookies are deleted when you close your browser. Persistent cookies remain on your device for a set period or until manually deleted. Most of our cookies have a lifespan between 30 minutes and 2 years, depending on their purpose. Essential cookies typically last for the duration of your session, while analytics and marketing cookies may persist for longer periods.',
            ],
            [
                'id' => 'updates',
                'title' => '8. Updates to This Cookie Policy',
                'content' => 'We may update this Cookie Policy from time to time to reflect changes in the cookies we use or for operational, legal, or regulatory reasons. We will notify you of any changes by: Posting the updated policy on this page. Updating the "Last Updated" date. Providing prominent notice on our Platform for significant changes. We encourage you to review this policy periodically.',
            ],
            [
                'id' => 'contact',
                'title' => '9. Contact Us',
                'content' => 'If you have questions about our use of cookies or this Cookie Policy, please contact us: Email: privacy@devmarket.com. Address: 123 Market Street, San Francisco, CA 94105. Phone: +1 (555) 123-4567. For more information about how we handle your personal data, please see our Privacy Policy.',
            ],
        ];

        return Inertia::render('cookie-policy', [
            'lastUpdated' => $lastUpdated,
            'sections' => $sections,
        ]);
    }
}
