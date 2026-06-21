/**
 * API Authentication Documentation
 * Guide to authenticating API requests
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocCode } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@inertiajs/react';
import { ArrowRight, Key, Shield, Lock } from 'lucide-react';

export default function ApiAuthPage() {
    const authMethods = [
        {
            icon: Key,
            title: 'API Keys',
            description: 'Simple key-based authentication for server-to-server calls',
        },
        {
            icon: Shield,
            title: 'OAuth 2.0',
            description: 'Secure authorization for third-party applications',
        },
    ];

    return (
        <DocLayout
            title="Authentication"
            description="Learn how to authenticate your API requests securely."
            articleId="api-auth"
            readTime="7 min"
            keywords="api authentication, api key, oauth, security, Dev Market api"
        >
            <DocSection>
                <DocParagraph>
                    All API requests must be authenticated. Dev Market supports multiple authentication 
                    methods to suit different use cases and security requirements.
                </DocParagraph>

                <DocNote type="warning">
                    Never expose your API keys in client-side code or public repositories. Use environment 
                    variables to store sensitive credentials.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Authentication Methods</DocHeading>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    {authMethods.map((method, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="flex items-start gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <method.icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{method.title}</h3>
                                    <p className="text-sm text-muted-foreground">{method.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>API Key Authentication</DocHeading>
                <DocParagraph>
                    API keys are the simplest way to authenticate. Include your key in the 
                    Authorization header with every request:
                </DocParagraph>
                <DocCode language="bash">
{`curl -X GET "https://api.devmarket.com/v1/products" \\
  -H "Authorization: Bearer km_live_your_api_key_here" \\
  -H "Content-Type: application/json"`}
                </DocCode>
                <DocNote type="info">
                    API keys start with <code className="rounded bg-muted px-1">km_live_</code> for production 
                    and <code className="rounded bg-muted px-1">km_test_</code> for sandbox environments.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Creating API Keys</DocHeading>
                <DocParagraph>
                    Follow these steps to create an API key:
                </DocParagraph>
                <DocList items={[
                    'Log in to your Dev Market account',
                    'Navigate to Settings > API Keys',
                    'Click "Create New API Key"',
                    'Select the permissions required for your integration',
                    'Give your key a descriptive name',
                    'Store the key securely - it won\'t be shown again',
                ]} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>API Key Permissions</DocHeading>
                <DocParagraph>
                    When creating an API key, you can restrict its permissions:
                </DocParagraph>
                <div className="space-y-2">
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-3">
                            <div>
                                <h4 className="font-semibold">read:products</h4>
                                <p className="text-sm text-muted-foreground">View products and categories</p>
                            </div>
                            <Badge variant="secondary">Read</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-3">
                            <div>
                                <h4 className="font-semibold">read:orders</h4>
                                <p className="text-sm text-muted-foreground">View order history</p>
                            </div>
                            <Badge variant="secondary">Read</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-3">
                            <div>
                                <h4 className="font-semibold">write:orders</h4>
                                <p className="text-sm text-muted-foreground">Create and manage orders</p>
                            </div>
                            <Badge className="bg-yellow-500">Write</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-3">
                            <div>
                                <h4 className="font-semibold">read:earnings</h4>
                                <p className="text-sm text-muted-foreground">View seller earnings</p>
                            </div>
                            <Badge variant="secondary">Read</Badge>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center justify-between p-3">
                            <div>
                                <h4 className="font-semibold">write:products</h4>
                                <p className="text-sm text-muted-foreground">Create and update products</p>
                            </div>
                            <Badge className="bg-red-500">Write</Badge>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>OAuth 2.0 Flow</DocHeading>
                <DocParagraph>
                    For applications that need to access user data, use OAuth 2.0:
                </DocParagraph>
                <div className="space-y-4">
                    <Card className="border">
                        <CardContent className="p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <Badge>Step 1</Badge>
                                <h4 className="font-semibold">Authorization Request</h4>
                            </div>
                            <p className="mb-3 text-sm text-muted-foreground">
                                Redirect users to our authorization endpoint:
                            </p>
                            <DocCode language="text">
{`https://devmarket.com/oauth/authorize?
  client_id=YOUR_CLIENT_ID&
  redirect_uri=https://yourapp.com/callback&
  response_type=code&
  scope=read:products read:orders`}
                            </DocCode>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <Badge>Step 2</Badge>
                                <h4 className="font-semibold">Access Token Exchange</h4>
                            </div>
                            <p className="mb-3 text-sm text-muted-foreground">
                                Exchange the authorization code for an access token:
                            </p>
                            <DocCode language="bash">
{`curl -X POST "https://api.devmarket.com/oauth/token" \\
  -d "grant_type=authorization_code" \\
  -d "code=AUTHORIZATION_CODE" \\
  -d "redirect_uri=https://yourapp.com/callback" \\
  -d "client_id=YOUR_CLIENT_ID" \\
  -d "client_secret=YOUR_CLIENT_SECRET"`}
                            </DocCode>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <Badge>Step 3</Badge>
                                <h4 className="font-semibold">Token Response</h4>
                            </div>
                            <p className="mb-3 text-sm text-muted-foreground">
                                You'll receive an access token and refresh token:
                            </p>
                            <DocCode language="json">
{`{
  "access_token": "km_oauth_access_token",
  "refresh_token": "km_oauth_refresh_token",
  "token_type": "Bearer",
  "expires_in": 3600
}`}
                            </DocCode>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Refreshing Tokens</DocHeading>
                <DocParagraph>
                    Access tokens expire after 1 hour. Use the refresh token to get a new one:
                </DocParagraph>
                <DocCode language="bash">
{`curl -X POST "https://api.devmarket.com/oauth/token" \\
  -d "grant_type=refresh_token" \\
  -d "refresh_token=YOUR_REFRESH_TOKEN" \\
  -d "client_id=YOUR_CLIENT_ID" \\
  -d "client_secret=YOUR_CLIENT_SECRET"`}
                </DocCode>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Security Best Practices</DocHeading>
                <Card className="mb-6 border-2 border-primary/20 bg-primary/5">
                    <CardContent className="p-5">
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2 text-sm">
                                <Lock className="h-4 w-4 shrink-0 text-primary" />
                                Use environment variables for API keys
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <Lock className="h-4 w-4 shrink-0 text-primary" />
                                Never commit keys to version control
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <Lock className="h-4 w-4 shrink-0 text-primary" />
                                Use the minimum required permissions
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <Lock className="h-4 w-4 shrink-0 text-primary" />
                                Rotate keys periodically
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <Lock className="h-4 w-4 shrink-0 text-primary" />
                                Use HTTPS for all API calls
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <Lock className="h-4 w-4 shrink-0 text-primary" />
                                Implement IP allowlisting for sensitive operations
                            </li>
                        </ul>
                    </CardContent>
                </Card>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Now that you understand authentication, explore the API:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/api/rest"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">REST API Reference</h4>
                            <p className="text-sm text-muted-foreground">Complete endpoint documentation</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/api/webhooks"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Webhooks</h4>
                            <p className="text-sm text-muted-foreground">Real-time notifications</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
