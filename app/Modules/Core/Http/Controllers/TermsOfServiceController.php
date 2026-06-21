<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class TermsOfServiceController extends Controller
{
    /**
     * Display the terms of service page.
     */
    public function index(): Response
    {
        $lastUpdated = 'February 13, 2026';

        $sections = [
            [
                'id' => 'introduction',
                'title' => '1. Introduction',
                'content' => 'Welcome to Dev Market. These Terms of Service ("Terms") govern your use of our website and services operated by Dev Market Inc. ("Company," "we," "our," or "us"). By accessing or using our services, you agree to be bound by these Terms. If you do not agree to these Terms, please do not use our services.',
            ],
            [
                'id' => 'definitions',
                'title' => '2. Definitions',
                'content' => '"Platform" refers to the Dev Market website and services. "User" means any individual or entity accessing the Platform. "Seller" means a User who offers digital products for sale. "Buyer" means a User who purchases digital products. "Products" means digital items such as code scripts, plugins, themes, templates, and other digital assets.',
            ],
            [
                'id' => 'account-registration',
                'title' => '3. Account Registration',
                'content' => 'To access certain features of the Platform, you must register for an account. You agree to provide accurate, current, and complete information during registration. You are responsible for maintaining the confidentiality of your account credentials. You are responsible for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account.',
            ],
            [
                'id' => 'seller-terms',
                'title' => '4. Seller Terms',
                'subsections' => [
                    [
                        'subtitle' => '4.1 Product Listings',
                        'content' => 'Sellers must provide accurate descriptions and previews of their Products. All Products must be original work or properly licensed. Sellers must own the rights to sell the Products they list. Products must not contain malicious code, viruses, or harmful content.',
                    ],
                    [
                        'subtitle' => '4.2 Pricing and Fees',
                        'content' => 'Sellers set their own prices for Products. Dev Market charges a commission fee on each sale. Commission rates are outlined in the Seller Agreement. Sellers receive payments according to our payout schedule.',
                    ],
                    [
                        'subtitle' => '4.3 Quality Standards',
                        'content' => 'All Products undergo a review process before approval. Products must meet our quality guidelines. We reserve the right to reject or remove Products that do not meet our standards.',
                    ],
                ],
            ],
            [
                'id' => 'buyer-terms',
                'title' => '5. Buyer Terms',
                'subsections' => [
                    [
                        'subtitle' => '5.1 Purchases',
                        'content' => 'Buyers must provide accurate payment information. All purchases are final unless covered by our refund policy. Buyers receive a license to use Products according to the license terms specified by the Seller.',
                    ],
                    [
                        'subtitle' => '5.2 Refund Policy',
                        'content' => 'Refunds may be issued within 30 days of purchase if the Product is defective or significantly different from its description. Refund requests must be submitted through our support system. Digital Products that have been downloaded may not be eligible for refunds.',
                    ],
                ],
            ],
            [
                'id' => 'licenses',
                'title' => '6. Licenses',
                'content' => 'Products sold on the Platform are licensed, not sold. The specific license terms are determined by the Seller and clearly displayed before purchase. Standard licenses typically allow use in a single project. Extended licenses may be available for broader usage rights. Buyers must adhere to the license terms specified for each Product.',
            ],
            [
                'id' => 'intellectual-property',
                'title' => '7. Intellectual Property',
                'content' => 'The Dev Market name, logo, and brand assets are our intellectual property. Users may not use our trademarks without prior written consent. Sellers retain ownership of their Products. The Platform and its original content are protected by copyright, trademark, and other laws.',
            ],
            [
                'id' => 'prohibited-activities',
                'title' => '8. Prohibited Activities',
                'content' => 'Users may not: Violate any applicable laws or regulations. Infringe on intellectual property rights. Distribute malicious code or harmful content. Engage in fraudulent activities. Harass other users or Platform staff. Attempt to circumvent security measures. Use the Platform for unauthorized commercial purposes.',
            ],
            [
                'id' => 'disclaimer',
                'title' => '9. Disclaimer',
                'content' => 'THE PLATFORM AND PRODUCTS ARE PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. WE DO NOT GUARANTEE THE QUALITY, ACCURACY, OR FUNCTIONALITY OF PRODUCTS. WE ARE NOT RESPONSIBLE FOR ANY DAMAGES ARISING FROM YOUR USE OF THE PLATFORM OR PRODUCTS.',
            ],
            [
                'id' => 'limitation-liability',
                'title' => '10. Limitation of Liability',
                'content' => 'TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES. OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE PAST 12 MONTHS.',
            ],
            [
                'id' => 'indemnification',
                'title' => '11. Indemnification',
                'content' => 'You agree to indemnify and hold harmless Dev Market and its affiliates from any claims, damages, or expenses arising from your use of the Platform, your violation of these Terms, or your infringement of any third-party rights.',
            ],
            [
                'id' => 'termination',
                'title' => '12. Termination',
                'content' => 'We may suspend or terminate your account at any time for any reason. Upon termination, your right to use the Platform ceases immediately. Sellers will receive payment for any pending sales. Provisions that by their nature should survive termination shall remain in effect.',
            ],
            [
                'id' => 'governing-law',
                'title' => '13. Governing Law',
                'content' => 'These Terms shall be governed by and construed in accordance with the laws of the State of California, without regard to its conflict of law provisions. Any disputes shall be resolved in the courts of San Francisco County, California.',
            ],
            [
                'id' => 'changes',
                'title' => '14. Changes to Terms',
                'content' => 'We reserve the right to modify these Terms at any time. We will notify users of significant changes via email or Platform announcement. Continued use of the Platform after changes constitutes acceptance of the modified Terms.',
            ],
            [
                'id' => 'contact',
                'title' => '15. Contact Information',
                'content' => 'For questions about these Terms, please contact us at: legal@devmarket.com',
            ],
        ];

        return Inertia::render('terms', [
            'lastUpdated' => $lastUpdated,
            'sections' => $sections,
        ]);
    }
}
