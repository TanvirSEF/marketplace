/**
 * Purchase Verification API Documentation
 * Guide for sellers to verify purchase codes
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocSteps } from '@/components/docs/doc-layout';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@inertiajs/react';
import { ArrowRight, Key, Shield, CheckCircle, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function PurchaseVerificationApiPage() {
    const [copiedExample, setCopiedExample] = useState<string | null>(null);

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedExample(id);
        setTimeout(() => setCopiedExample(null), 2000);
    };

    const verificationSteps = [
        {
            title: 'Generate API Token',
            description: 'Go to Settings > API Tokens and create a new token with verification permissions.',
        },
        {
            title: 'Prepare the Request',
            description: 'Construct your API request with the purchase code provided by the buyer.',
        },
        {
            title: 'Call the API',
            description: 'Send a GET request to the verification endpoint with your Bearer token.',
        },
        {
            title: 'Handle Response',
            description: 'Check the response to verify the purchase and get license details.',
        },
    ];

    const bashExample = `curl -X GET "https://devmarket.com/api/v1/verify-purchase?code=XXXX-XXXX-XXXX-XXXX" \\
     -H "Authorization: Bearer YOUR_API_TOKEN" \\
     -H "Accept: application/json"`;

    const phpExample = `<?php

use Illuminate\\Support\\Facades\\Http;

$response = Http::withToken('YOUR_API_TOKEN')
    ->get('https://devmarket.com/api/v1/verify-purchase', [
        'code' => 'XXXX-XXXX-XXXX-XXXX',
    ]);

if ($response->successful()) {
    $data = $response->json();
    // Purchase is valid
    echo "Valid license: " . $data['license_type'];
} else {
    // Invalid or error
    echo "Verification failed: " . $response->json('error');
}`;

    const javascriptExample = `const response = await fetch(
  'https://devmarket.com/api/v1/verify-purchase?code=XXXX-XXXX-XXXX-XXXX',
  {
    headers: {
      'Authorization': 'Bearer YOUR_API_TOKEN',
      'Accept': 'application/json',
    },
  }
);

const data = await response.json();

if (response.ok) {
  console.log('Valid license:', data.license_type);
} else {
  console.error('Verification failed:', data.error);
}`;

    const pythonExample = `import requests

response = requests.get(
    'https://devmarket.com/api/v1/verify-purchase',
    params={'code': 'XXXX-XXXX-XXXX-XXXX'},
    headers={
        'Authorization': 'Bearer YOUR_API_TOKEN',
        'Accept': 'application/json',
    }
)

data = response.json()

if response.ok:
    print(f"Valid license: {data['license_type']}")
else:
    print(f"Verification failed: {data['error']}")`;

    const successResponse = `{
  "success": true,
  "data": {
    "purchase_code": "A1B2C3D4-E5F6-7890-ABCD-EF1234567890",
    "license_type": "regular",
    "item": {
      "id": 123,
      "name": "Premium UI Kit",
      "slug": "premium-ui-kit"
    },
    "buyer": {
      "id": 456,
      "username": "johndoe",
      "email_hash": "a1b2c3d4e5f6..."
    },
    "purchased_at": "2026-02-15T10:30:00Z",
    "support_until": "2027-02-15T10:30:00Z",
    "support_active": true
  }
}`;

    const errorResponses = [
        {
            code: 404,
            title: 'Not Found',
            response: `{ "error": "Invalid purchase code", "code": 404 }`,
            description: 'The purchase code does not exist in our system.',
        },
        {
            code: 403,
            title: 'Forbidden',
            response: `{ "error": "This purchase code does not belong to your products", "code": 403 }`,
            description: 'The purchase is for a product you don\'t own.',
        },
        {
            code: 410,
            title: 'Gone',
            response: `{ "error": "This purchase has been refunded", "code": 410 }`,
            description: 'The purchase was refunded and is no longer valid.',
        },
    ];

    return (
        <DocLayout
            title="Purchase Verification API"
            description="Verify purchase codes to validate licenses for your products."
            articleId="api-purchase-verification"
            readTime="8 min"
            keywords="api, verification, purchase code, license, seller api"
        >
            <DocSection>
                <div className="flex items-center gap-2 mb-4">
                    <Badge variant="default">API</Badge>
                    <Badge variant="secondary">Sellers</Badge>
                </div>
                <DocParagraph>
                    The Purchase Verification API allows you to verify that a customer has a valid license
                    for your products. This is essential for providing support, activating software, or
                    granting access to premium features.
                </DocParagraph>

                <DocNote type="info">
                    This API requires authentication with a seller API token. Only sellers can verify
                    purchases for their own products.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>How It Works</DocHeading>
                <div className="grid gap-4 sm:grid-cols-3 mb-6">
                    <Card className="border-2">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Key className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-semibold">1. Get Code</h3>
                                <p className="text-sm text-muted-foreground">Customer provides their purchase code</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Shield className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-semibold">2. Verify</h3>
                                <p className="text-sm text-muted-foreground">Call the API to validate the code</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <CheckCircle className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-semibold">3. Grant Access</h3>
                                <p className="text-sm text-muted-foreground">Provide support or activate features</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Quick Start</DocHeading>
                <DocSteps steps={verificationSteps} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>API Endpoint</DocHeading>
                <Card className="mb-4">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-green-500">GET</Badge>
                            <code className="text-sm font-mono">/api/v1/verify-purchase</code>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <DocParagraph>
                            Verifies a purchase code and returns license details.
                        </DocParagraph>
                    </CardContent>
                </Card>

                <DocHeading level={3}>Request Parameters</DocHeading>
                <div className="rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-3 text-left font-medium">Parameter</th>
                                <th className="p-3 text-left font-medium">Type</th>
                                <th className="p-3 text-left font-medium">Required</th>
                                <th className="p-3 text-left font-medium">Description</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            <tr>
                                <td className="p-3 font-mono text-primary">code</td>
                                <td className="p-3">string</td>
                                <td className="p-3"><Badge variant="destructive">Yes</Badge></td>
                                <td className="p-3 text-muted-foreground">The purchase code to verify (format: XXXX-XXXX-XXXX-XXXX)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <DocHeading level={3}>Headers</DocHeading>
                <div className="rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-3 text-left font-medium">Header</th>
                                <th className="p-3 text-left font-medium">Value</th>
                                <th className="p-3 text-left font-medium">Required</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            <tr>
                                <td className="p-3 font-mono text-primary">Authorization</td>
                                <td className="p-3 font-mono">Bearer YOUR_API_TOKEN</td>
                                <td className="p-3"><Badge variant="destructive">Yes</Badge></td>
                            </tr>
                            <tr>
                                <td className="p-3 font-mono text-primary">Accept</td>
                                <td className="p-3 font-mono">application/json</td>
                                <td className="p-3"><Badge variant="secondary">Recommended</Badge></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Code Examples</DocHeading>
                <Tabs defaultValue="bash" className="w-full">
                    <TabsList className="grid w-full grid-cols-5">
                        <TabsTrigger value="bash">cURL</TabsTrigger>
                        <TabsTrigger value="php">PHP</TabsTrigger>
                        <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                        <TabsTrigger value="python">Python</TabsTrigger>
                    </TabsList>
                    <TabsContent value="bash">
                        <div className="relative">
                            <button
                                onClick={() => copyToClipboard(bashExample, 'bash')}
                                className="absolute right-2 top-2 p-2 rounded-md hover:bg-muted"
                            >
                                {copiedExample === 'bash' ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                            <pre className="rounded-lg bg-muted p-4 overflow-x-auto text-sm">
                                <code>{bashExample}</code>
                            </pre>
                        </div>
                    </TabsContent>
                    <TabsContent value="php">
                        <div className="relative">
                            <button
                                onClick={() => copyToClipboard(phpExample, 'php')}
                                className="absolute right-2 top-2 p-2 rounded-md hover:bg-muted"
                            >
                                {copiedExample === 'php' ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                            <pre className="rounded-lg bg-muted p-4 overflow-x-auto text-sm">
                                <code>{phpExample}</code>
                            </pre>
                        </div>
                    </TabsContent>
                    <TabsContent value="javascript">
                        <div className="relative">
                            <button
                                onClick={() => copyToClipboard(javascriptExample, 'javascript')}
                                className="absolute right-2 top-2 p-2 rounded-md hover:bg-muted"
                            >
                                {copiedExample === 'javascript' ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                            <pre className="rounded-lg bg-muted p-4 overflow-x-auto text-sm">
                                <code>{javascriptExample}</code>
                            </pre>
                        </div>
                    </TabsContent>
                    <TabsContent value="python">
                        <div className="relative">
                            <button
                                onClick={() => copyToClipboard(pythonExample, 'python')}
                                className="absolute right-2 top-2 p-2 rounded-md hover:bg-muted"
                            >
                                {copiedExample === 'python' ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                            <pre className="rounded-lg bg-muted p-4 overflow-x-auto text-sm">
                                <code>{pythonExample}</code>
                            </pre>
                        </div>
                    </TabsContent>
                </Tabs>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Response</DocHeading>
                
                <DocHeading level={3}>Success Response (200 OK)</DocHeading>
                <div className="relative mb-4">
                    <button
                        onClick={() => copyToClipboard(successResponse, 'success')}
                        className="absolute right-2 top-2 p-2 rounded-md hover:bg-muted z-10"
                    >
                        {copiedExample === 'success' ? (
                            <Check className="h-4 w-4 text-green-500" />
                        ) : (
                            <Copy className="h-4 w-4" />
                        )}
                    </button>
                    <pre className="rounded-lg bg-muted p-4 overflow-x-auto text-sm">
                        <code>{successResponse}</code>
                    </pre>
                </div>

                <DocHeading level={3}>Response Fields</DocHeading>
                <div className="rounded-lg border mb-6">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-3 text-left font-medium">Field</th>
                                <th className="p-3 text-left font-medium">Type</th>
                                <th className="p-3 text-left font-medium">Description</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            <tr>
                                <td className="p-3 font-mono text-primary">purchase_code</td>
                                <td className="p-3">string</td>
                                <td className="p-3 text-muted-foreground">The verified purchase code</td>
                            </tr>
                            <tr>
                                <td className="p-3 font-mono text-primary">license_type</td>
                                <td className="p-3">string</td>
                                <td className="p-3 text-muted-foreground">License type: "regular" or "extended"</td>
                            </tr>
                            <tr>
                                <td className="p-3 font-mono text-primary">item</td>
                                <td className="p-3">object</td>
                                <td className="p-3 text-muted-foreground">Product details (id, name, slug)</td>
                            </tr>
                            <tr>
                                <td className="p-3 font-mono text-primary">buyer</td>
                                <td className="p-3">object</td>
                                <td className="p-3 text-muted-foreground">Buyer details (id, username, hashed email)</td>
                            </tr>
                            <tr>
                                <td className="p-3 font-mono text-primary">purchased_at</td>
                                <td className="p-3">datetime</td>
                                <td className="p-3 text-muted-foreground">ISO 8601 timestamp of purchase</td>
                            </tr>
                            <tr>
                                <td className="p-3 font-mono text-primary">support_until</td>
                                <td className="p-3">datetime</td>
                                <td className="p-3 text-muted-foreground">Support expiration date (if applicable)</td>
                            </tr>
                            <tr>
                                <td className="p-3 font-mono text-primary">support_active</td>
                                <td className="p-3">boolean</td>
                                <td className="p-3 text-muted-foreground">Whether support is still active</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <DocHeading level={3}>Error Responses</DocHeading>
                <div className="space-y-4">
                    {errorResponses.map((error) => (
                        <Card key={error.code}>
                            <CardHeader className="pb-2">
                                <div className="flex items-center gap-2">
                                    <Badge variant="destructive">{error.code}</Badge>
                                    <span className="font-semibold">{error.title}</span>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground mb-2">{error.description}</p>
                                <pre className="rounded-lg bg-muted p-3 text-sm overflow-x-auto">
                                    <code>{error.response}</code>
                                </pre>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Rate Limiting</DocHeading>
                <DocParagraph>
                    The API is rate limited to prevent abuse. You can make up to 60 requests per minute
                    per API token. If you exceed this limit, you'll receive a 429 response:
                </DocParagraph>
                <pre className="rounded-lg bg-muted p-4 overflow-x-auto text-sm mb-4">
                    <code>{`{ "error": "Too many requests", "code": 429, "retry_after": 30 }`}</code>
                </pre>
                <DocNote type="warning">
                    Implement caching on your end to avoid repeated verification calls for the same
                    purchase code.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Security Best Practices</DocHeading>
                <DocList items={[
                    'Never expose your API token in client-side code',
                    'Store API tokens securely using environment variables',
                    'Implement server-side verification, not client-side',
                    'Cache verification results to reduce API calls',
                    'Log verification attempts for security auditing',
                    'Rotate API tokens periodically for enhanced security',
                ]} />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Need Help?</DocHeading>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/settings/api-tokens"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Manage API Tokens</h4>
                            <p className="text-sm text-muted-foreground">Create and manage your tokens</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                    <Link
                        href="/support"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">API Support</h4>
                            <p className="text-sm text-muted-foreground">Get help with integration</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
