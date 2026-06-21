<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SupportController extends Controller
{
    /**
     * Display the Help Center page.
     */
    public function helpCenter(): Response
    {
        $categories = [
            [
                'icon' => 'BookOpen',
                'title' => 'Documentation',
                'description' => 'Browse our comprehensive guides and tutorials',
                'href' => '/docs',
            ],
            [
                'icon' => 'MessageCircle',
                'title' => 'Contact Support',
                'description' => 'Get direct help from our support team',
                'href' => '/support',
            ],
            [
                'icon' => 'HelpCircle',
                'title' => 'FAQs',
                'description' => 'Find answers to commonly asked questions',
                'href' => '/faqs',
            ],
        ];

        return Inertia::render('help-center', [
            'categories' => $categories,
        ]);
    }

    /**
     * Handle contact form submission from Help Center.
     */
    public function submitHelpContact(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'subject' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'in:account,billing,technical,seller,feedback,other'],
            'message' => ['required', 'string', 'max:5000'],
        ]);

        // TODO: Implement actual email sending or ticket creation
        // For now, just redirect back with success message
        return back()->with('success', 'Your message has been sent successfully. We\'ll get back to you within 24 hours.');
    }

    /**
     * Display the Documentation page.
     */
    public function documentation(): Response
    {
        $categories = [
            [
                'id' => 'getting-started',
                'title' => 'Getting Started',
                'description' => 'Learn the basics of Dev Market',
                'icon' => 'Rocket',
                'articles' => [
                    ['title' => 'Welcome to Dev Market', 'href' => '/docs/welcome', 'readTime' => '3 min'],
                    ['title' => 'Creating Your Account', 'href' => '/docs/account', 'readTime' => '5 min'],
                    ['title' => 'Navigating the Marketplace', 'href' => '/docs/navigation', 'readTime' => '4 min', 'isNew' => true],
                    ['title' => 'Understanding Product Types', 'href' => '/docs/product-types', 'readTime' => '6 min'],
                ],
            ],
            [
                'id' => 'buying',
                'title' => 'Buying & Downloading',
                'description' => 'Everything about purchasing items',
                'icon' => 'ShoppingCart',
                'articles' => [
                    ['title' => 'How to Browse Products', 'href' => '/docs/browse', 'readTime' => '3 min'],
                    ['title' => 'Making a Purchase', 'href' => '/docs/purchase', 'readTime' => '5 min'],
                    ['title' => 'Downloading Your Items', 'href' => '/docs/download', 'readTime' => '3 min'],
                    ['title' => 'License Types Explained', 'href' => '/docs/licenses', 'readTime' => '7 min', 'isNew' => true],
                ],
            ],
            [
                'id' => 'selling',
                'title' => 'Selling on Dev Market',
                'description' => 'Start selling your digital products',
                'icon' => 'CreditCard',
                'articles' => [
                    ['title' => 'Becoming a Seller', 'href' => '/docs/become-seller', 'readTime' => '8 min'],
                    ['title' => 'Product Submission Guidelines', 'href' => '/docs/submission', 'readTime' => '10 min'],
                    ['title' => 'Pricing Your Products', 'href' => '/docs/pricing', 'readTime' => '5 min'],
                    ['title' => 'Managing Sales', 'href' => '/docs/sales', 'readTime' => '6 min'],
                ],
            ],
            [
                'id' => 'api',
                'title' => 'API Documentation',
                'description' => 'Integrate with our platform',
                'icon' => 'Code2',
                'articles' => [
                    ['title' => 'API Overview', 'href' => '/docs/api/overview', 'readTime' => '5 min'],
                    ['title' => 'Authentication', 'href' => '/docs/api/auth', 'readTime' => '7 min'],
                    ['title' => 'REST API Reference', 'href' => '/docs/api/rest', 'readTime' => '15 min'],
                    ['title' => 'License Activation API', 'href' => '/docs/api/license-activation', 'readTime' => '10 min', 'isNew' => true],
                    ['title' => 'Purchase Verification API', 'href' => '/docs/api/purchase-verification', 'readTime' => '8 min'],
                    ['title' => 'Webhooks', 'href' => '/docs/api/webhooks', 'readTime' => '8 min'],
                ],
            ],
        ];

        $featuredArticles = [
            ['title' => 'Quick Start Guide', 'href' => '/docs/quickstart', 'readTime' => '5 min'],
            ['title' => 'Best Practices for Sellers', 'href' => '/docs/best-practices', 'readTime' => '10 min'],
            ['title' => 'Security Guidelines', 'href' => '/docs/security', 'readTime' => '6 min'],
            ['title' => 'Frequently Asked Questions', 'href' => '/faqs', 'readTime' => '8 min'],
        ];

        return Inertia::render('documentation', [
            'categories' => $categories,
            'featuredArticles' => $featuredArticles,
        ]);
    }

    /**
     * Display the Contact Support page.
     */
    public function contactSupport(): Response
    {
        return Inertia::render('contact-support');
    }

    /**
     * Handle support ticket submission.
     */
    public function submitTicket(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'subject' => ['required', 'string', 'max:255'],
            'issue_type' => ['required', 'string', 'in:account,billing,technical,security,seller,feedback,other'],
            'priority' => ['required', 'string', 'in:low,medium,high,critical'],
            'order_id' => ['nullable', 'string', 'max:100'],
            'message' => ['required', 'string', 'max:10000'],
        ]);

        // TODO: Implement actual ticket creation in database or external system
        // For now, just redirect back with success message
        return back()->with('success', 'Your support ticket has been submitted successfully. Ticket reference: #KRM-'.strtoupper(substr(md5(time()), 0, 8)));
    }

    /**
     * Display the Refund Policy page.
     */
    public function refundPolicy(): Response
    {
        $lastUpdated = 'February 13, 2026';

        $sections = [
            [
                'id' => 'overview',
                'title' => '1. Refund Policy Overview',
                'content' => 'At Dev Market, we want you to be completely satisfied with your purchase. Our refund policy is designed to be fair to both buyers and sellers while ensuring a positive experience on our platform. We offer refunds for eligible purchases within 30 days of the transaction date.',
            ],
            [
                'id' => 'eligibility',
                'title' => '2. Refund Eligibility',
                'subsections' => [
                    [
                        'subtitle' => '2.1 Eligible for Refund',
                        'content' => 'You may request a refund if: The product does not work as described in the documentation. The product has a major defect that the seller cannot fix. The product is materially different from what was shown in the preview. You were charged incorrectly for a purchase. The product contains copyrighted material that infringes on your intellectual property.',
                    ],
                    [
                        'subtitle' => '2.2 Partial Refunds',
                        'content' => 'In some cases, we may offer partial refunds if: The product has minor issues that don\'t significantly affect functionality. You\'ve already downloaded and used the product extensively. The issue can be resolved with seller support.',
                    ],
                ],
            ],
            [
                'id' => 'non-refundable',
                'title' => '3. Non-Refundable Items',
                'content' => 'The following situations are generally not eligible for refunds: Products that work as described but don\'t meet your specific requirements. Products where you simply changed your mind after purchase. Issues caused by improper installation or customization. Products purchased more than 30 days ago. Subscription fees for partially used billing periods. Custom development or modification services.',
            ],
            [
                'id' => 'process',
                'title' => '4. How to Request a Refund',
                'subsections' => [
                    [
                        'subtitle' => '4.1 Contact the Seller First',
                        'content' => 'Before requesting a refund, we recommend contacting the seller through the product support tab. Many issues can be resolved quickly through direct communication with the seller.',
                    ],
                    [
                        'subtitle' => '4.2 Submit a Refund Request',
                        'content' => 'If the seller cannot resolve your issue, submit a refund request through your account: Go to your Dashboard > Purchases. Find the item you want to refund. Click "Request Refund" and provide detailed information about the issue. Attach any relevant screenshots or documentation.',
                    ],
                    [
                        'subtitle' => '4.3 Review Process',
                        'content' => 'Our support team will review your request within 2-3 business days. We may contact you or the seller for additional information. You\'ll receive an email notification with the decision.',
                    ],
                ],
            ],
            [
                'id' => 'timelines',
                'title' => '5. Refund Timelines',
                'content' => 'Once a refund is approved, the processing time depends on your original payment method: Credit/Debit Cards: 5-10 business days. PayPal: 3-5 business days. Bank Transfer: 7-14 business days. The refund will be credited to your original payment method. If that\'s not possible, we may offer account credit instead.',
            ],
            [
                'id' => 'digital-products',
                'title' => '6. Digital Products Specifics',
                'content' => 'Due to the nature of digital products, we have specific considerations: Downloaded products may still be subject to refund if they don\'t work as described. We may limit refunds for repeat downloaders of the same product category. License revocation: If you receive a refund, your license to use the product is automatically revoked.',
            ],
            [
                'id' => 'subscriptions',
                'title' => '7. Subscription Refunds',
                'content' => 'For subscription-based purchases: You can cancel your subscription at any time. Refunds for subscriptions are prorated based on usage. Annual subscriptions may be eligible for partial refunds within 14 days of renewal. Contact support for subscription refund requests.',
            ],
            [
                'id' => 'seller-refunds',
                'title' => '8. Seller Responsibilities',
                'content' => 'When a refund is issued: The refund amount is deducted from the seller\'s earnings. If the seller\'s available earnings are insufficient, the amount becomes a debt to be repaid. Excessive refunds may affect the seller\'s standing on the platform. Sellers can dispute refunds they believe are unjustified.',
            ],
            [
                'id' => 'exceptions',
                'title' => '9. Exceptions & Special Cases',
                'content' => 'We may make exceptions to this policy in certain circumstances: Proven fraud or misrepresentation. Technical issues on our platform that prevented proper delivery. Natural disasters or events beyond anyone\'s control. Each exception is evaluated on a case-by-case basis by our support team.',
            ],
            [
                'id' => 'chargebacks',
                'title' => '10. Chargebacks',
                'content' => 'If you initiate a chargeback with your bank or credit card company: Your Dev Market account may be suspended. You may lose access to all purchased items. Future purchases may be restricted. We recommend contacting our support team before initiating a chargeback, as we can usually resolve issues faster.',
            ],
            [
                'id' => 'contact',
                'title' => '11. Contact Us',
                'content' => 'If you have questions about our refund policy or need help with a refund request, please contact us: Email: refunds@devmarket.com. Support Form: Available on the Contact Support page. Response Time: Within 24 hours on business days.',
            ],
        ];

        return Inertia::render('refund-policy', [
            'lastUpdated' => $lastUpdated,
            'sections' => $sections,
        ]);
    }

    /**
     * Display the FAQs page.
     */
    public function faqs(): Response
    {
        $categories = [
            [
                'id' => 'general',
                'title' => 'General Questions',
                'icon' => 'HelpCircle',
                'faqs' => [
                    [
                        'question' => 'What is Dev Market?',
                        'answer' => 'Dev Market is a leading digital marketplace where creators can sell code scripts, plugins, themes, and other digital assets. We connect talented developers with customers worldwide, providing a secure platform for buying and selling high-quality digital products.',
                    ],
                    [
                        'question' => 'How do I create an account?',
                        'answer' => 'Creating an account is simple and free. Click the "Sign Up" button in the top right corner, enter your email address and create a password. You can also sign up using your Google or GitHub account. After registration, you\'ll receive a verification email to activate your account.',
                    ],
                    [
                        'question' => 'Is Dev Market free to use?',
                        'answer' => 'Yes, creating an account and browsing our marketplace is completely free. You only pay when you purchase a product. For sellers, we charge a small commission on each sale, which varies based on whether you sell exclusively on our platform.',
                    ],
                    [
                        'question' => 'What payment methods do you accept?',
                        'answer' => 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and in some regions, local payment methods. All payments are processed securely through our payment partners.',
                    ],
                ],
            ],
            [
                'id' => 'buying',
                'title' => 'Buying & Purchases',
                'icon' => 'ShoppingCart',
                'faqs' => [
                    [
                        'question' => 'How do I purchase a product?',
                        'answer' => 'To purchase a product, click the "Buy Now" or "Add to Cart" button on the product page. You\'ll be guided through our secure checkout process where you can review your order and complete payment. Once purchased, you\'ll have immediate access to download the product.',
                    ],
                    [
                        'question' => 'What license do I get with my purchase?',
                        'answer' => 'Most products come with a standard license that allows use in a single project. Extended licenses are available for products that will be used in multiple projects or for commercial redistribution. Check the product page for specific license details.',
                    ],
                    [
                        'question' => 'Can I get a refund?',
                        'answer' => 'Yes, we offer refunds within 30 days of purchase if the product doesn\'t work as described, is materially different from the preview, or has defects that cannot be fixed. Visit our Refund Policy page for complete details.',
                    ],
                    [
                        'question' => 'How do I download my purchased items?',
                        'answer' => 'After completing your purchase, go to your Dashboard and click on "Downloads". All your purchased items will be listed there with download links. You can download items as many times as needed, and you\'ll always have access to the latest version.',
                    ],
                    [
                        'question' => 'Do I get updates for purchased items?',
                        'answer' => 'Yes, when a seller updates a product you\'ve purchased, you\'ll receive a notification and can download the updated version from your Downloads page at no additional cost.',
                    ],
                ],
            ],
            [
                'id' => 'selling',
                'title' => 'Selling on Dev Market',
                'icon' => 'CreditCard',
                'faqs' => [
                    [
                        'question' => 'How do I become a seller?',
                        'answer' => 'To become a seller, go to your account settings and apply for a seller account. You\'ll need to provide some information about yourself and agree to our seller terms. Once approved, you can start uploading products for review.',
                    ],
                    [
                        'question' => 'What are the seller fees?',
                        'answer' => 'Our commission rates depend on exclusivity. Exclusive sellers (who sell only on Dev Market) pay a lower commission rate of 12.5-20%. Non-exclusive sellers pay 25-30%. The exact rate depends on your sales volume and product category.',
                    ],
                    [
                        'question' => 'How do I get paid?',
                        'answer' => 'Earnings are added to your account after each sale. You can request a withdrawal via PayPal, Payoneer, or direct bank transfer once your available earnings reach the minimum threshold ($50 for PayPal, $500 for bank transfer). Payouts are processed within 5-7 business days.',
                    ],
                    [
                        'question' => 'What products can I sell?',
                        'answer' => 'You can sell code scripts, plugins, themes, templates, graphics, and other digital assets that you own or have the rights to sell. All products must be original or properly licensed, and must pass our quality review process.',
                    ],
                    [
                        'question' => 'How long does the review process take?',
                        'answer' => 'Our team typically reviews submissions within 3-5 business days. Complex items may take longer. You\'ll receive an email notification once your product is approved or if revisions are needed.',
                    ],
                ],
            ],
            [
                'id' => 'account',
                'title' => 'Account & Security',
                'icon' => 'Shield',
                'faqs' => [
                    [
                        'question' => 'How do I reset my password?',
                        'answer' => 'Click "Forgot Password" on the login page and enter your email address. You\'ll receive a password reset link within a few minutes. If you don\'t see the email, check your spam folder or contact support.',
                    ],
                    [
                        'question' => 'How do I enable two-factor authentication?',
                        'answer' => 'Go to your Account Settings, then Security, and click "Enable 2FA". You can use an authenticator app (like Google Authenticator) or receive codes via SMS. We highly recommend enabling 2FA for enhanced account security.',
                    ],
                    [
                        'question' => 'Can I change my username?',
                        'answer' => 'For security and consistency reasons, usernames cannot be changed after account creation. If you absolutely need a different username, you\'ll need to create a new account. Contact support if you need assistance transferring your purchases.',
                    ],
                    [
                        'question' => 'How do I delete my account?',
                        'answer' => 'To delete your account, go to Account Settings > Privacy > Delete Account. Please note that this action is permanent and you\'ll lose access to all purchased items and earnings. Make sure to download any purchased items before deletion.',
                    ],
                ],
            ],
            [
                'id' => 'technical',
                'title' => 'Technical Support',
                'icon' => 'Zap',
                'faqs' => [
                    [
                        'question' => 'A product I bought isn\'t working. What should I do?',
                        'answer' => 'First, check the product documentation and FAQ section on the product page. If that doesn\'t help, contact the seller directly through the "Support" tab on the product page. If the seller doesn\'t respond within 48 hours, contact our support team.',
                    ],
                    [
                        'question' => 'How do I report a bug or security issue?',
                        'answer' => 'For security vulnerabilities, please email security@devmarket.com with details. For general bugs, use the "Report a Problem" link in the footer or contact support. We appreciate responsible disclosure and will investigate all reports promptly.',
                    ],
                    [
                        'question' => 'What browsers are supported?',
                        'answer' => 'Dev Market supports all modern browsers including Chrome, Firefox, Safari, and Edge (latest two versions). For the best experience, we recommend using the latest version of Chrome or Firefox.',
                    ],
                    [
                        'question' => 'Is there an API available?',
                        'answer' => 'Yes, we offer a REST API for developers. API access is available for sellers and partners. Visit our Documentation page for API documentation and to request API credentials.',
                    ],
                ],
            ],
        ];

        return Inertia::render('faqs', [
            'categories' => $categories,
        ]);
    }
}
