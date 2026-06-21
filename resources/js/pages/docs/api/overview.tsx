/**
 * API Overview Documentation
 * Introduction to the Dev Market API
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocNote, DocCode, DocTable } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@inertiajs/react';
import { ArrowRight, Code2, Zap, Shield, Globe } from 'lucide-react';

export default function ApiOverviewPage() {
    const features = [
        {
            icon: Code2,
            title: 'RESTful API',
            description: 'Standard REST endpoints for all marketplace operations',
        },
        {
            icon: Zap,
            title: 'Real-time Webhooks',
            description: 'Instant notifications for events like sales and purchases',
        },
        {
            icon: Shield,
            title: 'Secure Authentication',
            description: 'OAuth 2.0 and API key authentication options',
        },
        {
            icon: Globe,
            title: 'Global CDN',
            description: 'Fast response times with edge-cached endpoints',
        },
    ];

    const endpoints = [
        { method: 'GET', path: '/api/v1/products', description: 'List all products' },
        { method: 'GET', path: '/api/v1/products/{id}', description: 'Get product details' },
        { method: 'GET', path: '/api/v1/categories', description: 'List categories' },
        { method: 'GET', path: '/api/v1/users/me', description: 'Get current user' },
        { method: 'GET', path: '/api/v1/orders', description: 'List user orders' },
        { method: 'POST', path: '/api/v1/orders', description: 'Create an order' },
        { method: 'POST', path: '/api/v1/license/activate', description: 'Activate a software license' },
        { method: 'GET', path: '/api/v1/license/status', description: 'Check license activation status' },
        { method: 'GET', path: '/api/v1/verify-purchase', description: 'Verify a purchase code (sellers)' },
    ];

    const rateLimits = [
        ['Plan', 'Requests/Hour', 'Burst Limit'],
        ['Free', '100', '10'],
        ['Developer', '1,000', '50'],
        ['Business', '10,000', '200'],
        ['Enterprise', 'Unlimited', '500'],
    ];

    return (
        <DocLayout
            title="API Overview"
            description="Introduction to the Dev Market API and its capabilities for developers."
            articleId="api-overview"
            readTime="5 min"
            keywords="api, developer, rest api, integration, Dev Market api"
        >
            <DocSection>
                <DocParagraph>
                    The Dev Market API enables developers to integrate marketplace functionality 
                    into their applications. From retrieving product information to managing orders, 
                    our API provides programmatic access to all marketplace features.
                </DocParagraph>

                <DocNote type="info">
                    API access requires a developer account. Contact us to enable API access for your account.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Key Features</DocHeading>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    {features.map((feature, index) => (
                        <Card key={index} className="border-2">
                            <CardContent className="flex items-start gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <feature.icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{feature.title}</h3>
                                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Base URL</DocHeading>
                <DocParagraph>
                    All API requests should be made to our production endpoint:
                </DocParagraph>
                <DocCode language="text">
                    https://api.devmarket.com/v1
                </DocCode>
                <DocNote type="tip">
                    We also provide a sandbox environment for testing: https://sandbox.api.devmarket.com/v1
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Quick Start</DocHeading>
                <DocParagraph>
                    Make your first API call in minutes:
                </DocParagraph>
                <DocCode language="bash">
{`# Get list of products
curl -X GET "https://api.devmarket.com/v1/products" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`}
                </DocCode>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Common Endpoints</DocHeading>
                <DocParagraph>
                    Here are some frequently used endpoints:
                </DocParagraph>
                <div className="mb-6 space-y-2">
                    {endpoints.map((endpoint, index) => (
                        <Card key={index} className="border">
                            <CardContent className="flex items-center gap-4 p-3">
                                <Badge 
                                    variant={endpoint.method === 'GET' ? 'secondary' : 'default'}
                                    className="w-14 justify-center font-mono text-xs"
                                >
                                    {endpoint.method}
                                </Badge>
                                <code className="flex-1 text-sm">{endpoint.path}</code>
                                <span className="text-sm text-muted-foreground">{endpoint.description}</span>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Rate Limits</DocHeading>
                <DocParagraph>
                    API rate limits vary by plan:
                </DocParagraph>
                <DocTable headers={rateLimits[0]} rows={rateLimits.slice(1)} />
                <DocNote type="warning">
                    Exceeding rate limits will result in HTTP 429 responses. Implement exponential backoff in your integration.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Response Format</DocHeading>
                <DocParagraph>
                    All responses are returned in JSON format:
                </DocParagraph>
                <DocCode language="json">
{`{
  "success": true,
  "data": {
    "id": 123,
    "name": "Product Name",
    "price": 29.00
  },
  "meta": {
    "timestamp": "2024-01-15T12:00:00Z"
  }
}`}
                </DocCode>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Error Handling</DocHeading>
                <DocParagraph>
                    Errors are returned with appropriate HTTP status codes:
                </DocParagraph>
                <div className="space-y-2">
                    <Card className="border">
                        <CardContent className="flex items-center gap-4 p-3">
                            <Badge className="bg-red-500">400</Badge>
                            <span className="text-sm">Bad Request - Invalid parameters</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-4 p-3">
                            <Badge className="bg-red-500">401</Badge>
                            <span className="text-sm">Unauthorized - Invalid or missing API key</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-4 p-3">
                            <Badge className="bg-red-500">403</Badge>
                            <span className="text-sm">Forbidden - Insufficient permissions</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-4 p-3">
                            <Badge className="bg-red-500">404</Badge>
                            <span className="text-sm">Not Found - Resource doesn't exist</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-4 p-3">
                            <Badge className="bg-yellow-500">429</Badge>
                            <span className="text-sm">Too Many Requests - Rate limit exceeded</span>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="flex items-center gap-4 p-3">
                            <Badge className="bg-red-500">500</Badge>
                            <span className="text-sm">Internal Server Error - Try again later</span>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>SDKs & Libraries</DocHeading>
                <DocParagraph>
                    We provide official SDKs for popular languages:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-1 font-semibold">JavaScript/Node.js</h4>
                            <code className="text-sm text-muted-foreground">npm install @devmarket/sdk</code>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-1 font-semibold">Python</h4>
                            <code className="text-sm text-muted-foreground">pip install devmarket</code>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-1 font-semibold">PHP</h4>
                            <code className="text-sm text-muted-foreground">composer require devmarket/api</code>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-1 font-semibold">Ruby</h4>
                            <code className="text-sm text-muted-foreground">gem install devmarket</code>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Ready to integrate? Continue with these guides:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/api/auth"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Authentication</h4>
                            <p className="text-sm text-muted-foreground">Secure your API calls</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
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
                        href="/docs/api/license-activation"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">License Activation API</h4>
                            <p className="text-sm text-muted-foreground">Activate software licenses</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/docs/api/purchase-verification"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Purchase Verification API</h4>
                            <p className="text-sm text-muted-foreground">Verify customer purchases</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
