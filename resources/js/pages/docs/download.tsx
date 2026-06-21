/**
 * Downloading Your Items Documentation
 * Guide to accessing and downloading purchased products
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocSteps } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { ArrowRight, Package, Clock, HardDrive, AlertCircle, CheckCircle, RefreshCw, Archive, FolderOpen } from 'lucide-react';

export default function DownloadPage() {
    const downloadSteps = [
        {
            title: 'Go to Your Dashboard',
            description: 'Log in to your account and navigate to your dashboard at /dashboard.',
        },
        {
            title: 'Access Your Purchases',
            description: 'Click on "Purchases" or "Downloads" in the sidebar to see all your bought items.',
        },
        {
            title: 'Select the Product',
            description: 'Find the product you want to download and click on it to view details.',
        },
        {
            title: 'Download Files',
            description: 'Click the "Download" button. You can download all files or individual components.',
        },
        {
            title: 'Extract and Use',
            description: 'Extract the downloaded archive and follow the included documentation to use the product.',
        },
    ];

    const downloadInfo = [
        {
            icon: Package,
            title: 'File Format',
            description: 'Products are typically delivered as ZIP archives containing all necessary files.',
        },
        {
            icon: HardDrive,
            title: 'File Size',
            description: 'File sizes vary by product. Large files may take longer to download.',
        },
        {
            icon: Clock,
            title: 'Download Limit',
            description: 'You can download your purchases anytime. No expiration on download access.',
        },
        {
            icon: RefreshCw,
            title: 'Updates',
            description: 'When sellers update products, you can download the new version for free.',
        },
    ];

    const tips = [
        'Always download to a secure location on your computer',
        'Keep a backup of your downloads in cloud storage',
        'Check the included documentation before using the product',
        'Verify file integrity if downloads seem corrupted',
        'Contact support if you encounter any download issues',
    ];

    return (
        <DocLayout
            title="Downloading Your Items"
            description="How to access and download your purchased digital products from Dev Market."
            articleId="download"
            readTime="3 min"
            keywords="download, purchases, files, access, Dev Market downloads"
        >
            <DocSection>
                <DocParagraph>
                    After completing your purchase, your files are available for immediate download. 
                    This guide explains how to access your purchased products and manage your downloads.
                </DocParagraph>

                <DocNote type="info">
                    Downloads are available 24/7 from your dashboard. There's no limit on how many times 
                    you can download your purchased items.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>How to Download Your Purchases</DocHeading>
                <DocSteps steps={downloadSteps} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What to Expect</DocHeading>
                <DocParagraph>
                    Here's what you need to know about your downloads:
                </DocParagraph>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    {downloadInfo.map((info, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="flex items-start gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <info.icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{info.title}</h3>
                                    <p className="text-sm text-muted-foreground">{info.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Included</DocHeading>
                <DocParagraph>
                    A typical product download contains:
                </DocParagraph>
                <div className="space-y-3">
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Archive className="h-5 w-5 text-primary" />
                            <div>
                                <h4 className="text-sm font-semibold">Source Files</h4>
                                <p className="text-xs text-muted-foreground">Clean, unencrypted code that you can modify</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <FolderOpen className="h-5 w-5 text-primary" />
                            <div>
                                <h4 className="text-sm font-semibold">Documentation</h4>
                                <p className="text-xs text-muted-foreground">Installation guides and usage instructions</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <Package className="h-5 w-5 text-primary" />
                            <div>
                                <h4 className="text-sm font-semibold">Assets</h4>
                                <p className="text-xs text-muted-foreground">Images, icons, fonts, and other resources</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-3 p-3">
                            <CheckCircle className="h-5 w-5 text-primary" />
                            <div>
                                <h4 className="text-sm font-semibold">License File</h4>
                                <p className="text-xs text-muted-foreground">Your license certificate and terms</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Download Tips</DocHeading>
                <Card className="mb-6 border-2 border-primary/20 bg-primary/5">
                    <CardContent className="p-5">
                        <ul className="space-y-3">
                            {tips.map((tip, index) => (
                                <li key={index} className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 shrink-0 text-primary" />
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Getting Updates</DocHeading>
                <DocParagraph>
                    When sellers update their products, you'll have access to the new version at no extra cost:
                </DocParagraph>
                <DocList items={[
                    'Check your downloads page for update notifications',
                    'The version number and update date are shown for each product',
                    'Download the updated files just like the original purchase',
                    'Review the changelog to see what\'s new',
                    'Some updates may require configuration changes - check the documentation',
                ]} />
                <DocNote type="tip">
                    Enable email notifications to receive alerts when your purchased products are updated.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Troubleshooting Downloads</DocHeading>
                <div className="space-y-4">
                    <Card className="border">
                        <CardContent className="p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <AlertCircle className="h-5 w-5 text-yellow-500" />
                                <h4 className="font-semibold">Download Won't Start</h4>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Try a different browser, disable ad blockers, or clear your browser cache. 
                                If the problem persists, contact support.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <AlertCircle className="h-5 w-5 text-yellow-500" />
                                <h4 className="font-semibold">Corrupted File</h4>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Re-download the file and verify the file size matches. 
                                Use a tool like 7-Zip or WinRAR to extract archives.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <AlertCircle className="h-5 w-5 text-yellow-500" />
                                <h4 className="font-semibold">Missing Files</h4>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Contact the seller through their profile page or reach out to our support team. 
                                We'll help resolve any issues with your purchase.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Now that you can access your files, learn more about using them:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/licenses"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">License Types Explained</h4>
                            <p className="text-sm text-muted-foreground">Understand usage rights</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/support"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Get Support</h4>
                            <p className="text-sm text-muted-foreground">Need help? Contact us</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
