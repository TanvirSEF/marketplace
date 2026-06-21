/**
 * Creating Your Account Documentation
 * Step-by-step guide to setting up a Dev Market account
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocSteps } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle, User, Shield, Bell, Camera } from 'lucide-react';

export default function AccountPage() {
    const accountTypes = [
        {
            title: 'Buyer Account',
            description: 'Perfect for purchasing and downloading digital products.',
            features: ['Browse all products', 'Make purchases', 'Download files', 'Leave reviews', 'Contact support'],
        },
        {
            title: 'Seller Account',
            description: 'For creators who want to sell their digital products.',
            features: ['All buyer features', 'List products', 'Manage sales', 'View analytics', 'Receive payouts'],
        },
    ];

    const registrationSteps = [
        {
            title: 'Visit the Registration Page',
            description: 'Click the "Sign Up" button in the top navigation or visit /register directly.',
        },
        {
            title: 'Enter Your Email Address',
            description: 'Provide a valid email address that you have access to. This will be used for account verification and communication.',
        },
        {
            title: 'Create a Strong Password',
            description: 'Choose a secure password with at least 8 characters, including uppercase, lowercase, numbers, and special characters.',
        },
        {
            title: 'Verify Your Email',
            description: 'Check your inbox for a verification email and click the confirmation link to activate your account.',
        },
        {
            title: 'Complete Your Profile',
            description: 'Add your name, profile picture, and any additional information to personalize your account.',
        },
    ];

    const securityTips = [
        'Use a unique password that you don\'t use elsewhere',
        'Enable two-factor authentication (2FA) for extra security',
        'Keep your recovery codes in a safe place',
        'Never share your login credentials',
        'Review your account activity regularly',
    ];

    return (
        <DocLayout
            title="Creating Your Account"
            description="Learn how to create and set up your Dev Market account in just a few minutes."
            articleId="account"
            readTime="5 min"
            keywords="create account, sign up, register, Dev Market account, profile setup"
        >
            <DocSection>
                <DocParagraph>
                    Creating an account on Dev Market is quick, free, and gives you access to thousands of 
                    digital products. This guide will walk you through the registration process and help you 
                    set up your profile for the best experience.
                </DocParagraph>

                <DocNote type="info">
                    You can browse products without an account, but you'll need to register to make purchases, 
                    leave reviews, or sell products.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Account Types</DocHeading>
                <DocParagraph>
                    Dev Market offers a unified account system. When you create an account, you automatically 
                    get buyer capabilities. You can upgrade to seller status at any time.
                </DocParagraph>
                <div className="mb-6 grid gap-4 md:grid-cols-2">
                    {accountTypes.map((type, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="p-5">
                                <div className="mb-3 flex items-center gap-2">
                                    <h3 className="text-lg font-semibold">{type.title}</h3>
                                    {index === 1 && (
                                        <Badge className="bg-primary/10 text-primary">Upgrade</Badge>
                                    )}
                                </div>
                                <p className="mb-4 text-sm text-muted-foreground">{type.description}</p>
                                <ul className="space-y-2">
                                    {type.features.map((feature, featureIndex) => (
                                        <li key={featureIndex} className="flex items-center gap-2 text-sm">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Registration Process</DocHeading>
                <DocParagraph>
                    Follow these steps to create your Dev Market account:
                </DocParagraph>
                <DocSteps steps={registrationSteps} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Social Login Options</DocHeading>
                <DocParagraph>
                    For faster registration, you can sign up using your existing social accounts:
                </DocParagraph>
                <DocList items={[
                    'Google - Sign up instantly with your Google account',
                    'GitHub - Perfect for developers, syncs your public profile',
                    'Twitter - Quick registration using your Twitter credentials',
                ]} />
                <DocNote type="tip">
                    When using social login, make sure your email address is verified on the social platform 
                    to avoid any issues with account recovery.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Password Requirements</DocHeading>
                <DocParagraph>
                    To ensure your account security, your password must meet the following requirements:
                </DocParagraph>
                <Card className="mb-6 border-2">
                    <CardContent className="p-5">
                        <ul className="space-y-2">
                            <li className="flex items-center gap-2 text-sm">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                Minimum 8 characters
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                At least one uppercase letter (A-Z)
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                At least one lowercase letter (a-z)
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                At least one number (0-9)
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                At least one special character (!@#$%^&*)
                            </li>
                        </ul>
                    </CardContent>
                </Card>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Email Verification</DocHeading>
                <DocParagraph>
                    After registration, you'll receive a verification email. This step is important because:
                </DocParagraph>
                <DocList items={[
                    'It confirms you own the email address',
                    'It\'s required for making purchases',
                    'It enables password recovery',
                    'It ensures you receive important notifications',
                ]} />
                <DocNote type="warning">
                    If you don't receive the verification email within 5 minutes, check your spam folder. 
                    You can also request a new verification email from the login page.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Setting Up Your Profile</DocHeading>
                <DocParagraph>
                    Once your account is verified, complete your profile to get the most out of Dev Market:
                </DocParagraph>
                <div className="space-y-4">
                    <Card className="border">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <User className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold">Display Name</h4>
                                <p className="text-sm text-muted-foreground">
                                    Your public name shown on reviews and seller profiles. Can be different from your real name.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Camera className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold">Profile Picture</h4>
                                <p className="text-sm text-muted-foreground">
                                    Upload a professional avatar. Recommended size is 200x200 pixels in JPG or PNG format.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Bell className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold">Notification Preferences</h4>
                                <p className="text-sm text-muted-foreground">
                                    Choose how you want to receive updates about purchases, sales, and platform news.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Shield className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold">Two-Factor Authentication</h4>
                                <p className="text-sm text-muted-foreground">
                                    Add an extra layer of security by enabling 2FA using an authenticator app.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Account Security Best Practices</DocHeading>
                <DocParagraph>
                    Keep your account secure by following these recommendations:
                </DocParagraph>
                <Card className="mb-6 border-2 border-primary/20 bg-primary/5">
                    <CardContent className="p-5">
                        <ul className="space-y-3">
                            {securityTips.map((tip, index) => (
                                <li key={index} className="flex items-center gap-2 text-sm">
                                    <Shield className="h-4 w-4 text-primary" />
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Troubleshooting</DocHeading>
                <div className="space-y-4">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Didn't receive verification email?</h4>
                            <p className="text-sm text-muted-foreground">
                                Check your spam folder, wait a few minutes, or try requesting a new verification email. 
                                Make sure you entered the correct email address.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Forgot your password?</h4>
                            <p className="text-sm text-muted-foreground">
                                Click "Forgot Password" on the login page and enter your email. You'll receive a link to reset your password.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Account locked?</h4>
                            <p className="text-sm text-muted-foreground">
                                After multiple failed login attempts, your account may be temporarily locked. 
                                Wait 30 minutes or contact support for assistance.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Now that your account is set up, here's what you can do next:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/navigation"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Navigate the Marketplace</h4>
                            <p className="text-sm text-muted-foreground">Learn how to browse products</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/product-types"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Explore Product Types</h4>
                            <p className="text-sm text-muted-foreground">Discover available products</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/become-seller"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Become a Seller</h4>
                            <p className="text-sm text-muted-foreground">Start selling your products</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/settings/profile"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Edit Your Profile</h4>
                            <p className="text-sm text-muted-foreground">Customize your account</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
