<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class PrivacyPolicyController extends Controller
{
    /**
     * Display the privacy policy page.
     */
    public function index(): Response
    {
        $lastUpdated = 'February 13, 2026';

        $sections = [
            [
                'id' => 'introduction',
                'title' => '1. Introduction',
                'content' => 'Dev Market Inc. ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services. Please read this policy carefully. By using our services, you consent to the practices described in this policy.',
            ],
            [
                'id' => 'information-collected',
                'title' => '2. Information We Collect',
                'subsections' => [
                    [
                        'subtitle' => '2.1 Personal Information',
                        'content' => 'We may collect personal information that you voluntarily provide, including: Name and email address, Username and password, Payment information (processed securely by third-party providers), Profile information, Communications with our support team.',
                    ],
                    [
                        'subtitle' => '2.2 Automatically Collected Information',
                        'content' => 'When you access our Platform, we automatically collect: IP address and device information, Browser type and version, Pages visited and time spent, Referring website addresses, Geographic location (country/region), Device identifiers.',
                    ],
                    [
                        'subtitle' => '2.3 Cookies and Tracking Technologies',
                        'content' => 'We use cookies and similar technologies to: Remember your preferences and settings, Keep you signed in, Understand how you use our Platform, Provide personalized content and ads, Analyze Platform performance. You can manage cookie preferences through your browser settings.',
                    ],
                ],
            ],
            [
                'id' => 'use-of-information',
                'title' => '3. How We Use Your Information',
                'content' => 'We use the information we collect to: Provide, operate, and maintain our Platform. Process transactions and send related information. Send you technical notices and support messages. Respond to your comments and questions. Send marketing communications (with your consent). Detect and prevent fraud and abuse. Improve our Platform and develop new features. Conduct research and analytics.',
            ],
            [
                'id' => 'sharing-information',
                'title' => '4. How We Share Your Information',
                'subsections' => [
                    [
                        'subtitle' => '4.1 Service Providers',
                        'content' => 'We share information with third-party service providers who perform services on our behalf, including: Payment processors (Stripe, PayPal). Cloud hosting providers. Email service providers. Analytics services. Customer support tools.',
                    ],
                    [
                        'subtitle' => '4.2 Business Transfers',
                        'content' => 'If we are involved in a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.',
                    ],
                    [
                        'subtitle' => '4.3 Legal Requirements',
                        'content' => 'We may disclose information when required by law or in response to valid legal requests from governmental authorities.',
                    ],
                    [
                        'subtitle' => '4.4 With Your Consent',
                        'content' => 'We may share information for any other purpose with your consent.',
                    ],
                ],
            ],
            [
                'id' => 'data-security',
                'title' => '5. Data Security',
                'content' => 'We use industry-standard security practices and continuously monitor our systems to protect against unauthorized access.',
                'subsections' => [
                    [
                        'subtitle' => '5.1 Security Measures',
                        'content' => 'We implement appropriate technical and organizational measures to protect your information, including: Encryption of data in transit and at rest. Regular security assessments and audits. Access controls and authentication. Employee training on data protection. However, no method of transmission over the Internet is 100% secure. We cannot guarantee absolute security.',
                    ],
                    [
                        'subtitle' => '5.2 Anti-Scam Protection',
                        'content' => 'We do not request sensitive information outside of our secure platform. All official communications from Dev Market will only come through our verified channels. If you receive any suspicious requests for personal or financial information claiming to be from us, please report it immediately to privacy@devmarket.com.',
                    ],
                ],
            ],
            [
                'id' => 'data-retention',
                'title' => '6. Data Retention',
                'content' => 'We retain your information for as long as your account is active or as needed to provide services. We may retain information to: Comply with legal obligations. Resolve disputes. Enforce our agreements. Support business operations. When data is no longer needed, we will securely delete or anonymize it.',
            ],
            [
                'id' => 'your-rights',
                'title' => '7. Your Rights',
                'subsections' => [
                    [
                        'subtitle' => '7.1 Access and Portability',
                        'content' => 'You have the right to request a copy of your personal information. You may request your data in a portable format.',
                    ],
                    [
                        'subtitle' => '7.2 Correction',
                        'content' => 'You can update your account information at any time. You may request correction of inaccurate data.',
                    ],
                    [
                        'subtitle' => '7.3 Deletion',
                        'content' => 'You may request deletion of your personal information. We will comply subject to legal retention requirements.',
                    ],
                    [
                        'subtitle' => '7.4 Opt-Out',
                        'content' => 'You can opt out of marketing communications. You can manage cookie preferences through your browser.',
                    ],
                ],
            ],
            [
                'id' => 'international-transfers',
                'title' => '8. International Data Transfers',
                'content' => 'Your information may be transferred to and processed in countries other than your country of residence. We ensure appropriate safeguards are in place for such transfers, including: Standard contractual clauses. Data processing agreements. Compliance with applicable data protection laws.',
            ],
            [
                'id' => 'children-privacy',
                'title' => '9. Children\'s Privacy',
                'content' => 'Our services are not intended for users under the age of 18. We do not knowingly collect personal information from children. If you believe we have collected information from a child, please contact us immediately.',
            ],
            [
                'id' => 'third-party-links',
                'title' => '10. Third-Party Links',
                'content' => 'Our Platform may contain links to third-party websites. We are not responsible for the privacy practices of these sites. We encourage you to read their privacy policies.',
            ],
            [
                'id' => 'california-rights',
                'title' => '11. California Privacy Rights',
                'content' => 'California residents have additional rights under the CCPA, including: Right to know what information is collected and shared. Right to delete personal information. Right to opt-out of the sale of personal information. Right to non-discrimination for exercising privacy rights. To exercise these rights, contact us at privacy@devmarket.com.',
            ],
            [
                'id' => 'gdpr-rights',
                'title' => '12. GDPR Rights (EU Users)',
                'content' => 'If you are located in the European Economic Area, you have additional rights under GDPR: Right to access and rectification. Right to erasure ("right to be forgotten"). Right to restrict processing. Right to data portability. Right to object to processing. Right to withdraw consent. Right to lodge a complaint with a supervisory authority.',
            ],
            [
                'id' => 'policy-changes',
                'title' => '13. Changes to This Policy',
                'content' => 'We may update this Privacy Policy from time to time. We will notify you of any changes by: Posting the new policy on this page. Updating the "Last Updated" date. Sending you an email for significant changes. We encourage you to review this policy periodically.',
            ],
            [
                'id' => 'contact',
                'title' => '14. Contact Us',
                'content' => 'If you have questions about this Privacy Policy, please contact us: Email: privacy@devmarket.com. Address: 123 Market Street, San Francisco, CA 94105. Phone: +1 (555) 123-4567.',
            ],
        ];

        return Inertia::render('privacy', [
            'lastUpdated' => $lastUpdated,
            'sections' => $sections,
        ]);
    }
}
