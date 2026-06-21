/**
 * Webhooks Documentation
 * Guide to setting up real-time notifications
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocList, DocNote, DocCode, DocTable } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { ArrowRight, Webhook, Shield, RefreshCw, Zap } from 'lucide-react';

export default function ApiWebhooksPage() {
    const eventTypes = [
        { event: 'order.created', description: 'New order placed' },
        { event: 'order.completed', description: 'Order payment completed' },
        { event: 'order.refunded', description: 'Order refunded' },
        { event: 'product.approved', description: 'Product approved for sale' },
        { event: 'product.updated', description: 'Product information updated' },
        { event: 'review.created', description: 'New review posted' },
        { event: 'payout.processed', description: 'Seller payout processed' },
    ];

    return (
        <DocLayout
            title="Webhooks"
            description="Set up webhooks to receive real-time notifications for your applications."
            articleId="api-webhooks"
            readTime="8 min"
            keywords="webhooks, notifications, events, real-time, Dev Market api"
        >
            <DocSection>
                <DocParagraph>
                    Webhooks allow your application to receive real-time notifications when events 
                    occur in Dev Market. Instead of polling the API, we'll push event data to 
                    your configured endpoint.
                </DocParagraph>

                <DocNote type="info">
                    Webhooks are available on Developer and Business plans. Contact support to enable webhooks for your account.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>How Webhooks Work</DocHeading>
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    <Card className="border-2">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Zap className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Event Triggered</h3>
                                <p className="text-sm text-muted-foreground">
                                    An event occurs (e.g., new order)
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Webhook className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-semibold">POST Request</h3>
                                <p className="text-sm text-muted-foreground">
                                    We send a POST to your endpoint
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <Shield className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Verify Signature</h3>
                                <p className="text-sm text-muted-foreground">
                                    Validate the request signature
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-2">
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <RefreshCw className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Acknowledge</h3>
                                <p className="text-sm text-muted-foreground">
                                    Return 200 OK to confirm receipt
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Available Events</DocHeading>
                <DocParagraph>
                    Subscribe to these event types:
                </DocParagraph>
                <div className="mb-6 space-y-2">
                    {eventTypes.map((event, index) => (
                        <Card key={index} className="border">
                            <CardContent className="flex items-center justify-between p-3">
                                <code className="text-sm font-mono">{event.event}</code>
                                <span className="text-sm text-muted-foreground">{event.description}</span>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Webhook Payload</DocHeading>
                <DocParagraph>
                    All webhook payloads follow this structure:
                </DocParagraph>
                <DocCode language="json">
{`{
  "id": "evt_1234567890abcdef",
  "type": "order.created",
  "created_at": "2024-01-15T12:00:00Z",
  "data": {
    "order": {
      "id": 12345,
      "total": 49.00,
      "currency": "USD",
      "items": [
        {
          "product_id": 123,
          "product_name": "Premium Theme",
          "license": "commercial",
          "price": 49.00
        }
      ],
      "buyer": {
        "id": 42,
        "email": "buyer@example.com"
      }
    }
  },
  "metadata": {
    "attempt": 1,
    "max_attempts": 5
  }
}`}
                </DocCode>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Verifying Signatures</DocHeading>
                <DocParagraph>
                    Always verify webhook signatures to ensure requests are from Dev Market:
                </DocParagraph>
                <DocCode language="javascript">
{`const crypto = require('crypto');

function verifySignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// Express.js example
app.post('/webhook', (req, res) => {
  const signature = req.headers['x-dev-signature'];
  
  if (!verifySignature(req.body, signature, process.env.WEBHOOK_SECRET)) {
    return res.status(401).send('Invalid signature');
  }
  
  // Process webhook
  console.log('Received event:', req.body.type);
  res.status(200).send('OK');
});`}
                </DocCode>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Headers</DocHeading>
                <DocParagraph>
                    Each webhook request includes these headers:
                </DocParagraph>
                <DocTable 
                    headers={['Header', 'Description']}
                    rows={[
                        ['X-Dev-Signature', 'HMAC SHA256 signature of the payload'],
                        ['X-Dev-Timestamp', 'Unix timestamp when the webhook was sent'],
                        ['X-Dev-Event', 'The event type that triggered the webhook'],
                        ['Content-Type', 'application/json'],
                    ]}
                />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Retry Policy</DocHeading>
                <DocParagraph>
                    If your endpoint is unavailable, we'll retry with exponential backoff:
                </DocParagraph>
                <DocList items={[
                    'First retry: 1 minute after initial attempt',
                    'Second retry: 5 minutes after first retry',
                    'Third retry: 15 minutes after second retry',
                    'Fourth retry: 1 hour after third retry',
                    'Final retry: 6 hours after fourth retry',
                ]} />
                <DocNote type="warning">
                    After 5 failed attempts, the webhook will be disabled. You'll need to re-enable it from your dashboard.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Best Practices</DocHeading>
                <Card className="mb-6 border-2 border-primary/20 bg-primary/5">
                    <CardContent className="p-5">
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2 text-sm">
                                <Shield className="h-4 w-4 shrink-0 text-primary" />
                                Always verify webhook signatures
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <RefreshCw className="h-4 w-4 shrink-0 text-primary" />
                                Return 200 OK quickly, then process asynchronously
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <Shield className="h-4 w-4 shrink-0 text-primary" />
                                Make your endpoint idempotent (handle duplicate events)
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <Shield className="h-4 w-4 shrink-0 text-primary" />
                                Log all webhook payloads for debugging
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <Shield className="h-4 w-4 shrink-0 text-primary" />
                                Use HTTPS with a valid SSL certificate
                            </li>
                        </ul>
                    </CardContent>
                </Card>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Testing Webhooks</DocHeading>
                <DocParagraph>
                    Use these tools to test your webhook integration:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Sandbox Mode</h4>
                            <p className="text-sm text-muted-foreground">
                                Test webhooks in our sandbox environment without affecting production data.
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border">
                        <CardContent className="p-4">
                            <h4 className="mb-2 font-semibold">Manual Triggers</h4>
                            <p className="text-sm text-muted-foreground">
                                Send test events from your dashboard to verify your endpoint.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Continue exploring the API:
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
