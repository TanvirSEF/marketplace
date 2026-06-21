/**
 * REST API Reference Documentation
 * Complete endpoint documentation
 */

import { DocLayout, DocSection, DocHeading, DocParagraph, DocNote, DocCode, DocTable } from '@/components/docs/doc-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

export default function ApiRestPage() {
    const productEndpoints = [
        ['GET', '/api/v1/products', 'List all products'],
        ['GET', '/api/v1/products/{id}', 'Get product details'],
        ['GET', '/api/v1/products/{id}/reviews', 'Get product reviews'],
        ['GET', '/api/v1/categories', 'List all categories'],
        ['GET', '/api/v1/categories/{id}/products', 'Products by category'],
    ];

    const userEndpoints = [
        ['GET', '/api/v1/users/me', 'Get current user'],
        ['GET', '/api/v1/users/me/purchases', 'Get purchase history'],
        ['GET', '/api/v1/users/me/favorites', 'Get favorite products'],
    ];

    const orderEndpoints = [
        ['GET', '/api/v1/orders', 'List orders'],
        ['GET', '/api/v1/orders/{id}', 'Get order details'],
        ['POST', '/api/v1/orders', 'Create an order'],
        ['GET', '/api/v1/orders/{id}/download', 'Get download URL'],
    ];

    const sellerEndpoints = [
        ['GET', '/api/v1/seller/products', 'List seller products'],
        ['POST', '/api/v1/seller/products', 'Create product'],
        ['PUT', '/api/v1/seller/products/{id}', 'Update product'],
        ['DELETE', '/api/v1/seller/products/{id}', 'Delete product'],
        ['GET', '/api/v1/seller/sales', 'Get sales report'],
        ['GET', '/api/v1/seller/earnings', 'Get earnings summary'],
    ];

    return (
        <DocLayout
            title="REST API Reference"
            description="Complete reference documentation for all REST API endpoints."
            articleId="api-rest"
            readTime="15 min"
            keywords="rest api, endpoints, reference, api documentation, Dev Market"
        >
            <DocSection>
                <DocParagraph>
                    This reference documents every API endpoint available on Dev Market. 
                    All endpoints require authentication and return JSON responses.
                </DocParagraph>

                <DocNote type="info">
                    Base URL: <code className="rounded bg-muted px-1">https://api.devmarket.com</code>
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Products API</DocHeading>
                <DocParagraph>
                    Endpoints for accessing product information:
                </DocParagraph>
                
                <div className="mb-6 space-y-2">
                    {productEndpoints.map(([method, path, description], index) => (
                        <Card key={index} className="border">
                            <CardContent className="flex items-center gap-4 p-3">
                                <Badge 
                                    variant={method === 'GET' ? 'secondary' : 'default'}
                                    className="w-14 justify-center font-mono text-xs"
                                >
                                    {method}
                                </Badge>
                                <code className="flex-1 text-sm">{path}</code>
                                <span className="text-sm text-muted-foreground">{description}</span>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <DocHeading level={3}>List Products</DocHeading>
                <DocParagraph>
                    Retrieve a paginated list of products with optional filters:
                </DocParagraph>
                <DocCode language="bash">
{`GET /api/v1/products

# Query Parameters
?category=wordpress        # Filter by category
&price_min=10             # Minimum price
&price_max=100            # Maximum price
&sort=popular             # Sort: popular, newest, price_asc, price_desc
&page=1                   # Page number
&per_page=20              # Items per page (max 100)`}
                </DocCode>
                <DocParagraph>
                    Response:
                </DocParagraph>
                <DocCode language="json">
{`{
  "success": true,
  "data": [
    {
      "id": 123,
      "name": "Premium WordPress Theme",
      "slug": "premium-wordpress-theme",
      "description": "A modern, responsive theme...",
      "price": 49.00,
      "category": {
        "id": 5,
        "name": "WordPress",
        "slug": "wordpress"
      },
      "author": {
        "id": 42,
        "name": "John Doe",
        "avatar": "https://..."
      },
      "rating": 4.8,
      "reviews_count": 156,
      "sales_count": 2340,
      "preview_url": "https://...",
      "created_at": "2024-01-15T12:00:00Z",
      "updated_at": "2024-02-20T08:30:00Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 1523,
    "last_page": 77
  }
}`}
                </DocCode>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Users API</DocHeading>
                <DocParagraph>
                    Endpoints for user account information:
                </DocParagraph>
                <div className="mb-6 space-y-2">
                    {userEndpoints.map(([method, path, description], index) => (
                        <Card key={index} className="border">
                            <CardContent className="flex items-center gap-4 p-3">
                                <Badge 
                                    variant="secondary"
                                    className="w-14 justify-center font-mono text-xs"
                                >
                                    {method}
                                </Badge>
                                <code className="flex-1 text-sm">{path}</code>
                                <span className="text-sm text-muted-foreground">{description}</span>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <DocHeading level={3}>Get Current User</DocHeading>
                <DocCode language="bash">
{`GET /api/v1/users/me
Authorization: Bearer YOUR_API_KEY`}
                </DocCode>
                <DocCode language="json">
{`{
  "success": true,
  "data": {
    "id": 42,
    "name": "John Doe",
    "email": "john@example.com",
    "avatar": "https://...",
    "role": "buyer",
    "created_at": "2023-06-15T10:00:00Z",
    "purchases_count": 23,
    "is_seller": true
  }
}`}
                </DocCode>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Orders API</DocHeading>
                <DocParagraph>
                    Endpoints for managing orders and purchases:
                </DocParagraph>
                <div className="mb-6 space-y-2">
                    {orderEndpoints.map(([method, path, description], index) => (
                        <Card key={index} className="border">
                            <CardContent className="flex items-center gap-4 p-3">
                                <Badge 
                                    variant={method === 'GET' ? 'secondary' : 'default'}
                                    className="w-14 justify-center font-mono text-xs"
                                >
                                    {method}
                                </Badge>
                                <code className="flex-1 text-sm">{path}</code>
                                <span className="text-sm text-muted-foreground">{description}</span>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <DocHeading level={3}>Create Order</DocHeading>
                <DocCode language="bash">
{`POST /api/v1/orders
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json

{
  "items": [
    {
      "product_id": 123,
      "license": "commercial"
    }
  ],
  "payment_method": "stripe",
  "coupon_code": "SAVE10"
}`}
                </DocCode>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Seller API</DocHeading>
                <DocParagraph>
                    Endpoints for sellers to manage products and view analytics:
                </DocParagraph>
                <div className="mb-6 space-y-2">
                    {sellerEndpoints.map(([method, path, description], index) => (
                        <Card key={index} className="border">
                            <CardContent className="flex items-center gap-4 p-3">
                                <Badge 
                                    variant={method === 'GET' ? 'secondary' : method === 'DELETE' ? 'destructive' : 'default'}
                                    className="w-14 justify-center font-mono text-xs"
                                >
                                    {method}
                                </Badge>
                                <code className="flex-1 text-sm">{path}</code>
                                <span className="text-sm text-muted-foreground">{description}</span>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <DocNote type="warning">
                    Seller endpoints require seller account status and appropriate permissions.
                </DocNote>
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Pagination</DocHeading>
                <DocParagraph>
                    List endpoints support cursor-based pagination:
                </DocParagraph>
                <DocTable 
                    headers={['Parameter', 'Type', 'Default', 'Description']}
                    rows={[
                        ['page', 'integer', '1', 'Page number'],
                        ['per_page', 'integer', '20', 'Items per page (max 100)'],
                        ['cursor', 'string', 'null', 'Cursor for next page'],
                    ]}
                />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>Filtering & Sorting</DocHeading>
                <DocParagraph>
                    Most list endpoints support filtering and sorting:
                </DocParagraph>
                <DocTable 
                    headers={['Parameter', 'Example', 'Description']}
                    rows={[
                        ['sort', 'sort=created_at:desc', 'Sort by field and direction'],
                        ['filter', 'filter[category]=wordpress', 'Filter by field value'],
                        ['search', 'search=theme', 'Full-text search'],
                        ['include', 'include=author,reviews', 'Include related data'],
                    ]}
                />
            </DocSection>

            <DocSection>
                <DocHeading level={2}>What's Next?</DocHeading>
                <DocParagraph>
                    Learn about real-time notifications with webhooks:
                </DocParagraph>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/docs/api/webhooks"
                        className="group flex items-center justify-between rounded-lg border p-4 transition-colors hover:border-primary hover:bg-muted/50"
                    >
                        <div>
                            <h4 className="font-semibold">Webhooks</h4>
                            <p className="text-sm text-muted-foreground">Real-time event notifications</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Link>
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
                </div>
            </DocSection>
        </DocLayout>
    );
}
