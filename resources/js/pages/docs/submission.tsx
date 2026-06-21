/**
 * Product Submission Guidelines Documentation
 * Standards and requirements for submitting products
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocSteps } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { ArrowRight, FileCode, Image, FileText, CheckCircle, XCircle, Clock, Shield } from 'lucide-react';

export default function SubmissionPage() {
    const submissionSteps = [
        {
            title: 'Prepare Your Files',
            description: 'Organize your source code, assets, and documentation into a clean structure.',
        },
        {
            title: 'Create Product Listing',
            description: 'Write a compelling title, description, and select appropriate tags and categories.',
        },
        {
            title: 'Upload Files',
            description: 'Upload your main files, preview images, and any additional assets.',
        },
        {
            title: 'Set Pricing',
            description: 'Choose your pricing structure for each license type.',
        },
        {
            title: 'Submit for Review',
            description: 'Submit your product for our quality review process.',
        },
        {
            title: 'Await Approval',
            description: 'Our team reviews your submission within 3-5 business days.',
        },
    ];

    const fileRequirements = [
        {
            icon: FileCode,
            title: 'Source Code',
            requirements: ['Clean, well-commented code', 'No encrypted or obfuscated files', 'No external dependencies without permission', 'Working demo or preview'],
        },
        {
            icon: FileText,
            title: 'Documentation',
            requirements: ['Installation instructions', 'Configuration guide', 'Usage examples', 'Troubleshooting section'],
        },
        {
            icon: Image,
            title: 'Previews',
            requirements: ['High-quality screenshots', 'Minimum 590px width', 'JPG, PNG, or GIF format', 'Accurate representation of product'],
        },
    ];

    const qualityStandards = [
        'Code follows best practices and modern standards',
        'No security vulnerabilities',
        'Cross-browser compatibility (where applicable)',
        'Responsive design (for web products)',
        'No broken links or missing assets',
        'Proper error handling',
        'Clean file structure',
    ];

    const commonRejections = [
        { reason: 'Code Quality Issues', description: 'Poorly structured, unoptimized, or hard-to-maintain code' },
        { reason: 'Missing Documentation', description: 'Incomplete or unclear installation and usage instructions' },
        { reason: 'Security Concerns', description: 'Vulnerabilities like SQL injection, XSS, or insecure practices' },
        { reason: 'Preview Quality', description: 'Low-quality screenshots or misleading previews' },
        { reason: 'Duplicate Content', description: 'Product too similar to existing items in the marketplace' },
    ];

    return (
        <DocLayout
            title="Product Submission Guidelines"
            description="Standards and requirements for submitting products to the Dev Market marketplace."
            articleId="submission"
            readTime="10 min"
            keywords="submission guidelines, product requirements, upload, approval, Dev Market"
        >
            <DocSection>
                <DocParagraph>
                    To maintain the quality of our marketplace, all products go through a review process 
                    before being approved for sale. This guide outlines our requirements and helps you 
                    prepare a submission that will pass review the first time.
                </DocParagraph>

                <DocNote type="info">
                    The review process typically takes 3-5 business days. You'll receive an email notification 
                    once your product is approved or if changes are needed.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Submission Process</DocHeading>
                <DocSteps steps={submissionSteps} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>File Requirements</DocHeading>
                <div className="mb-6 grid gap-6">
                    {fileRequirements.map((req, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="p-5">
                                <div className="mb-4 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                        <req.icon className="h-5 w-5 text-primary" />
                                    </div>
                                    <h3 className="text-lg font-semibold">{req.title}</h3>
                                </div>
                                <ul className="space-y-2">
                                    {req.requirements.map((item, i) => (
                                        <li key={i} className="flex items-center gap-2 text-sm">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Quality Standards</DocHeading>
                <DocParagraph>
                    All products must meet these quality standards to be approved:
                </DocParagraph>
                <Card className="mb-6 border-2 border-primary/20 bg-primary/5">
                    <CardContent className="p-5">
                        <ul className="space-y-3">
                            {qualityStandards.map((standard, index) => (
                                <li key={index} className="flex items-center gap-2 text-sm">
                                    <Shield className="h-4 w-4 shrink-0 text-primary" />
                                    {standard}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Code Guidelines</DocHeading>
                <DocParagraph>
                    Follow these coding standards to ensure your product passes review:
                </DocParagraph>
                <div className="space-y-4">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">PHP Products</h4>
                            <DocList items={[
                                'Use PSR-12 coding standards',
                                'Validate and sanitize all user inputs',
                                'Use prepared statements for database queries',
                                'Include proper error handling',
                            ]} />
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">JavaScript Products</h4>
                            <DocList items={[
                                'Use modern ES6+ syntax when appropriate',
                                'Include source maps for minified files',
                                'Avoid global namespace pollution',
                                'Handle async operations properly',
                            ]} />
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">WordPress Products</h4>
                            <DocList items={[
                                'Follow WordPress Coding Standards',
                                'Use WordPress APIs when available',
                                'Properly escape all output',
                                'Include uninstall.php for plugins',
                            ]} />
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Documentation Requirements</DocHeading>
                <DocParagraph>
                    Good documentation is essential for customer satisfaction. Your documentation should include:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm">System requirements</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm">Installation steps</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm">Configuration options</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm">Usage examples</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm">API reference (if applicable)</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm">Changelog/history</span>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Common Rejection Reasons</DocHeading>
                <DocParagraph>
                    Understanding common rejection reasons can help you avoid them:
                </DocParagraph>
                <div className="space-y-3">
                    {commonRejections.map((item, index) => (
                        <Card key={index} className="border">
                            <CardContent className="p-4">
                                <div className="mb-1 flex items-center gap-2">
                                    <XCircle className="h-5 w-5 text-red-500" />
                                    <h4 className="font-semibold">{item.reason}</h4>
                                </div>
                                <p className="text-sm text-muted-foreground">{item.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <DocNote type="warning">
                    Repeated submissions of low-quality products may result in seller account restrictions.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Review Timeline</DocHeading>
                <div className="mb-6 flex items-center gap-4">
                    <Clock className="h-6 w-6 text-primary" />
                    <div>
                        <p className="font-semibold">3-5 Business Days</p>
                        <p className="text-sm text-muted-foreground">
                            Standard review time for new submissions
                        </p>
                    </div>
                </div>
                <DocList items={[
                    'Initial review: 1-2 days for basic checks',
                    'Technical review: 2-3 days for code analysis',
                    'Final approval: Same day if all checks pass',
                    'Re-review: 1-2 days for updated submissions',
                ]} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Ready to submit your product? Here are helpful resources:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/pricing"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Pricing Your Products</h4>
                            <p className="text-sm text-muted-foreground">Set competitive prices</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/sales"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Managing Sales</h4>
                            <p className="text-sm text-muted-foreground">Track your performance</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
