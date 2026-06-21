/**
 * License Activation API Documentation
 * Guide for developers to integrate license activation into their software
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocNote, DocSteps, DocCode } from '@/components/docs/doc-layout';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@inertiajs/react';
import { ArrowRight, Key, Shield, CheckCircle, Copy, Check, Code2, Globe, Lock, Zap } from 'lucide-react';
import { useState } from 'react';

export default function LicenseActivationApiPage() {
    const [copiedExample, setCopiedExample] = useState<string | null>(null);

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedExample(id);
        setTimeout(() => setCopiedExample(null), 2000);
    };

    const activationSteps = [
        {
            title: 'Get License Key',
            description: 'The buyer receives their license key from the order confirmation or download page.',
        },
        {
            title: 'Enter in Software',
            description: 'The buyer enters the license key in your software\'s activation dialog.',
        },
        {
            title: 'Call the API',
            description: 'Your software calls the activation endpoint with the license key and optional domain.',
        },
        {
            title: 'Handle Response',
            description: 'On success, activate the software. On error, show appropriate message to user.',
        },
    ];

    const activateBash = `curl -X POST "https://devmarket.com/api/v1/license/activate" \\
     -H "Content-Type: application/json" \\
     -H "Accept: application/json" \\
     -d '{
       "license_key": "5A6A4992-F2BD1622-377C2C38-0C99C8E6",
       "domain": "example.com"
     }'`;

    const activatePhp = `<?php

use Illuminate\\Support\\Facades\\Http;

$response = Http::post('https://devmarket.com/api/v1/license/activate', [
    'license_key' => '5A6A4992-F2BD1622-377C2C38-0C99C8E6',
    'domain' => 'example.com', // optional
]);

if ($response->successful()) {
    $data = $response->json('data');
    // License activated successfully
    echo "Activated! Remaining: " . $data['activations']['remaining'];
} else {
    // Handle error
    echo "Activation failed: " . $response->json('error');
}`;

    const activateJavascript = `const response = await fetch(
  'https://devmarket.com/api/v1/license/activate',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      license_key: '5A6A4992-F2BD1622-377C2C38-0C99C8E6',
      domain: 'example.com', // optional
    }),
  }
);

const data = await response.json();

if (response.ok) {
  console.log('Activated!', data.data.activations.remaining, 'remaining');
} else {
  console.error('Activation failed:', data.error);
}`;

    const activatePython = `import requests

response = requests.post(
    'https://devmarket.com/api/v1/license/activate',
    json={
        'license_key': '5A6A4992-F2BD1622-377C2C38-0C99C8E6',
        'domain': 'example.com',  # optional
    },
    headers={'Accept': 'application/json'}
)

data = response.json()

if response.ok:
    print(f"Activated! Remaining: {data['data']['activations']['remaining']}")
else:
    print(f"Activation failed: {data['error']}")`;

    const statusBash = `curl -X GET "https://devmarket.com/api/v1/license/status?license_key=5A6A4992-F2BD1622-377C2C38-0C99C8E6" \\
     -H "Accept: application/json"`;

    const successResponse = `{
  "success": true,
  "data": {
    "license_key": "5A6A4992-F2BD1622-377C2C38-0C99C8E6",
    "license_type": "regular",
    "product": {
      "id": 123,
      "name": "Premium WordPress Theme",
      "slug": "premium-wordpress-theme",
      "version": "2.1.0"
    },
    "activation": {
      "id": 456,
      "domain": "example.com",
      "activated_at": "2024-01-15T10:30:00Z",
      "ip_address": "192.168.1.100"
    },
    "activations": {
      "current": 1,
      "max": 3,
      "remaining": 2
    },
    "support": {
      "active": true,
      "until": "2024-07-15T10:30:00Z"
    }
  }
}`;

    const errorResponses = [
        {
            code: 404,
            title: 'Not Found',
            response: `{ "success": false, "error": "License key not found" }`,
            description: 'The license key does not exist in our system.',
        },
        {
            code: 403,
            title: 'Forbidden',
            response: `{ "success": false, "error": "This license has been refunded" }`,
            description: 'The license was refunded or order is not completed.',
        },
        {
            code: 409,
            title: 'Conflict',
            response: `{ "success": false, "error": "Activation limit reached. Maximum 3 activation(s) allowed." }`,
            description: 'The license has reached its maximum activations.',
        },
        {
            code: 422,
            title: 'Validation Error',
            response: `{ "errors": { "license_key": ["Invalid license key format"] } }`,
            description: 'The license key format is invalid.',
        },
    ];

    const formatComparison = [
        ['Field', 'Format', 'Length', 'Example', 'Use Case'],
        ['License Key', 'XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX', '35 chars', '5A6A4992-F2BD1622-377C2C38-0C99C8E6', 'Software Activation'],
        ['Purchase Code', 'XXXX-XXXX-XXXX-XXXX', '19 chars', 'A1B2-C3D4-E5F6-7890', 'Support Verification'],
    ];

    return (
        <DocLayout
            title="License Activation API"
            description="Activate and manage software licenses programmatically from your applications."
            articleId="api-license-activation"
            readTime="10 min"
            keywords="api, license, activation, software, license key, activation api"
        >
            <DocSection>
                <div className="flex items-center gap-2 mb-4">
                    <Badge variant="default">API</Badge>
                    <Badge variant="secondary">Developers</Badge>
                    <Badge variant="outline">Public</Badge>
                </div>
                <DocParagraph>
                    The License Activation API enables software developers to activate licenses directly from
                    their applications. This is perfect for building license-protected software that needs to
                    verify and track activations across domains or installations.
                </DocParagraph>

                <DocNote type="info">
                    This API is <strong>publicly accessible</strong> — no API token required. The license key
                    itself serves as the authentication credential.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>License Key vs Purchase Code</DocHeading>
                <DocParagraph>
                    Understanding the difference between these two identifiers is crucial for proper integration:
                </DocParagraph>
                <div className="rounded-lg border overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                            <tr>
                                {formatComparison[0].map((header, i) => (
                                    <th key={i} className="p-3 text-left font-medium">{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {formatComparison.slice(1).map((row, i) => (
                                <tr key={i}>
                                    {row.map((cell, j) => (
                                        <td key={j} className={`p-3 ${j === 0 ? 'font-medium' : 'text-muted-foreground'}`}>
                                            {j === 2 || j === 3 ? <code className="text-xs">{cell}</code> : cell}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <DocNote type="tip">
                    Use <strong>License Key</strong> for software activation. Use <strong>Purchase Code</strong> for
                    seller-side purchase verification (requires seller API token).
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>How It Works</DocHeading>
                <div className="grid gap-4 sm:grid-cols-4 mb-6">
                    <Card className="border-2">
                        <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Key className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="font-semibold">1. Get Key</h3>
                            <p className="text-xs text-muted-foreground">Buyer receives license key</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Code2 className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="font-semibold">2. Enter</h3>
                            <p className="text-xs text-muted-foreground">Enter in software</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Globe className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="font-semibold">3. Activate</h3>
                            <p className="text-xs text-muted-foreground">Call activation API</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <CheckCircle className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="font-semibold">4. Unlocked</h3>
                            <p className="text-xs text-muted-foreground">Software activated!</p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Quick Start</DocHeading>
                <DocSteps steps={activationSteps} />
            </DocSection>

            {/* Activate Endpoint */}
            <DocSection>
                <DocHeading level={2}>Activate License</DocHeading>
                <Card className="mb-4">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-blue-500">POST</Badge>
                            <code className="text-sm font-mono">/api/v1/license/activate</code>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <DocParagraph>
                            Activates a license key for use. Optionally binds to a specific domain.
                        </DocParagraph>
                        <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">Rate Limit: 5 req/min/IP</Badge>
                        </div>
                    </CardContent>
                </Card>

                <DocHeading level={3}>Request Body</DocHeading>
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
                                <td className="p-3 font-mono text-primary">license_key</td>
                                <td className="p-3">string</td>
                                <td className="p-3"><Badge variant="destructive">Yes</Badge></td>
                                <td className="p-3 text-muted-foreground">35-char license key (format: XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX)</td>
                            </tr>
                            <tr>
                                <td className="p-3 font-mono text-primary">domain</td>
                                <td className="p-3">string</td>
                                <td className="p-3"><Badge variant="secondary">No</Badge></td>
                                <td className="p-3 text-muted-foreground">Domain to bind (max 255 chars, e.g., example.com)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <DocHeading level={3}>Code Examples</DocHeading>
                <Tabs defaultValue="bash" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="bash">cURL</TabsTrigger>
                        <TabsTrigger value="php">PHP</TabsTrigger>
                        <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                        <TabsTrigger value="python">Python</TabsTrigger>
                    </TabsList>
                    <TabsContent value="bash">
                        <div className="relative">
                            <DocCode language="bash">{activateBash}</DocCode>
                            <button
                                onClick={() => copyToClipboard(activateBash, 'activate-bash')}
                                className="absolute right-2 top-2 rounded-md p-2 hover:bg-muted"
                            >
                                {copiedExample === 'activate-bash' ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </TabsContent>
                    <TabsContent value="php">
                        <div className="relative">
                            <DocCode language="php">{activatePhp}</DocCode>
                            <button
                                onClick={() => copyToClipboard(activatePhp, 'activate-php')}
                                className="absolute right-2 top-2 rounded-md p-2 hover:bg-muted"
                            >
                                {copiedExample === 'activate-php' ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </TabsContent>
                    <TabsContent value="javascript">
                        <div className="relative">
                            <DocCode language="javascript">{activateJavascript}</DocCode>
                            <button
                                onClick={() => copyToClipboard(activateJavascript, 'activate-js')}
                                className="absolute right-2 top-2 rounded-md p-2 hover:bg-muted"
                            >
                                {copiedExample === 'activate-js' ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </TabsContent>
                    <TabsContent value="python">
                        <div className="relative">
                            <DocCode language="python">{activatePython}</DocCode>
                            <button
                                onClick={() => copyToClipboard(activatePython, 'activate-py')}
                                className="absolute right-2 top-2 rounded-md p-2 hover:bg-muted"
                            >
                                {copiedExample === 'activate-py' ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </TabsContent>
                </Tabs>

                <DocHeading level={3}>Success Response (200 OK)</DocHeading>
                <DocCode language="json">{successResponse}</DocCode>

                <DocHeading level={3}>Error Responses</DocHeading>
                <div className="space-y-4">
                    {errorResponses.map((error, index) => (
                        <Card key={index} className="border-l-4 border-l-destructive">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Badge variant="destructive">{error.code}</Badge>
                                    <span className="font-medium">{error.title}</span>
                                </div>
                                <div className="mb-2">
                                    <DocCode language="json">{error.response}</DocCode>
                                </div>
                                <p className="text-sm text-muted-foreground">{error.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            {/* Status Endpoint */}
            <DocSection>
                <DocHeading level={2}>Get License Status</DocHeading>
                <Card className="mb-4">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-green-500">GET</Badge>
                            <code className="text-sm font-mono">/api/v1/license/status</code>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <DocParagraph>
                            Retrieves the current activation status of a license, including active domains and remaining activations.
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
                                <td className="p-3 font-mono text-primary">license_key</td>
                                <td className="p-3">string</td>
                                <td className="p-3"><Badge variant="destructive">Yes</Badge></td>
                                <td className="p-3 text-muted-foreground">35-char license key to check</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <DocHeading level={3}>Example Request</DocHeading>
                <DocCode language="bash">{statusBash}</DocCode>
            </DocSection>

            {/* Deactivate Endpoint */}
            <DocSection>
                <DocHeading level={2}>Deactivate Domain</DocHeading>
                <Card className="mb-4">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-blue-500">POST</Badge>
                            <code className="text-sm font-mono">/api/v1/license/deactivate</code>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <DocParagraph>
                            Deactivates a license for a specific domain, freeing up an activation slot.
                        </DocParagraph>
                    </CardContent>
                </Card>

                <DocHeading level={3}>Request Body</DocHeading>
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
                                <td className="p-3 font-mono text-primary">license_key</td>
                                <td className="p-3">string</td>
                                <td className="p-3"><Badge variant="destructive">Yes</Badge></td>
                                <td className="p-3 text-muted-foreground">35-char license key</td>
                            </tr>
                            <tr>
                                <td className="p-3 font-mono text-primary">domain</td>
                                <td className="p-3">string</td>
                                <td className="p-3"><Badge variant="destructive">Yes</Badge></td>
                                <td className="p-3 text-muted-foreground">Domain to deactivate</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </DocSection>

            {/* Check Endpoint */}
            <DocSection>
                <DocHeading level={2}>Check Activation Availability</DocHeading>
                <Card className="mb-4">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-green-500">GET</Badge>
                            <code className="text-sm font-mono">/api/v1/license/check</code>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <DocParagraph>
                            Pre-checks if a license can be activated before attempting activation. Useful for UI validation.
                        </DocParagraph>
                    </CardContent>
                </Card>

                <DocHeading level={3}>Response</DocHeading>
                <DocCode language="json">{`{
  "can_activate": true,
  "remaining": 2
}`}</DocCode>
            </DocSection>

            {/* Best Practices */}
            <DocSection>
                <DocHeading level={2}>Best Practices</DocHeading>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Card className="border-2">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Shield className="h-5 w-5 text-primary" />
                                <h3 className="font-semibold">Validate Format First</h3>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Always validate the license key format locally before making API calls to reduce unnecessary requests.
                            </p>
                            <div className="mt-2 text-xs">
                                <DocCode language="regex">{"^[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}$"}</DocCode>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Zap className="h-5 w-5 text-primary" />
                                <h3 className="font-semibold">Cache Status</h3>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Store activation status locally to reduce API calls. Only re-verify periodically or on critical operations.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Lock className="h-5 w-5 text-primary" />
                                <h3 className="font-semibold">Secure Storage</h3>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Never expose license keys in client-side code, URLs, or logs. Store securely using encryption.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Globe className="h-5 w-5 text-primary" />
                                <h3 className="font-semibold">Handle Rate Limits</h3>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Implement exponential backoff when receiving HTTP 429 responses. The limit is 5 requests per minute per IP.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            {/* Related */}
            <DocSection>
                <DocHeading level={2}>Related Documentation</DocHeading>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Link href="/docs/api/purchase-verification" className="group">
                        <Card className="h-full transition-colors hover:border-primary">
                            <CardContent className="flex items-center gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <ArrowRight className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold group-hover:text-primary">Purchase Verification API</h3>
                                    <p className="text-sm text-muted-foreground">For sellers to verify purchase codes</p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                    <Link href="/docs/api/webhooks" className="group">
                        <Card className="h-full transition-colors hover:border-primary">
                            <CardContent className="flex items-center gap-4 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <ArrowRight className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold group-hover:text-primary">Webhooks</h3>
                                    <p className="text-sm text-muted-foreground">Get notified of license events</p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </div>
            </DocSection>
        </DocLayout>
    );
}
