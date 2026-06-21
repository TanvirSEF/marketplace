/**
 * Purchase Code Display Component
 * Shows the purchase code with copy functionality for buyers
 */

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useClipboard } from '@/hooks/use-clipboard';
import { CheckCircle, Copy, Info, Shield, Clock } from 'lucide-react';
import { useState } from 'react';

interface PurchaseCodeDisplayProps {
    purchaseCode: string;
    licenseType: 'regular' | 'extended';
    purchasedAt: string;
    supportUntil?: string | null;
    productName: string;
    sellerName: string;
}

export function PurchaseCodeDisplay({
    purchaseCode,
    licenseType,
    purchasedAt,
    supportUntil,
    productName,
    sellerName,
}: PurchaseCodeDisplayProps) {
    const [copiedText, copy] = useClipboard();
    const copied = copiedText !== null;
    const [showFullCode, setShowFullCode] = useState(false);

    // Format the purchase code for display (XXXX-XXXX-XXXX-XXXX)
    const formatPurchaseCode = (code: string) => {
        return code.toUpperCase();
    };

    // Mask the code partially for security
    const maskedCode = showFullCode
        ? formatPurchaseCode(purchaseCode)
        : `${purchaseCode.slice(0, 8).toUpperCase()}-****-****-${purchaseCode.slice(-4).toUpperCase()}`;

    const handleCopy = () => {
        copy(formatPurchaseCode(purchaseCode));
    };

    const isSupportActive = supportUntil ? new Date(supportUntil) > new Date() : false;

    return (
        <Card className="border-2">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">Purchase Code</CardTitle>
                    </div>
                    <Badge variant={licenseType === 'extended' ? 'default' : 'secondary'}>
                        {licenseType === 'extended' ? 'Extended License' : 'Regular License'}
                    </Badge>
                </div>
                <CardDescription>
                    Use this code to verify your purchase with the seller or activate the product
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Purchase Code */}
                <div className="rounded-lg bg-muted p-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                            <p className="font-mono text-lg tracking-wide">{maskedCode}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowFullCode(!showFullCode)}
                                className="text-xs"
                            >
                                {showFullCode ? 'Hide' : 'Show'}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCopy}
                                className="gap-2"
                            >
                                {copied ? (
                                    <>
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4" />
                                        Copy
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Product Info */}
                <div className="grid gap-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Product:</span>
                        <span className="font-medium">{productName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Seller:</span>
                        <span className="font-medium">{sellerName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Purchased:</span>
                        <span className="font-medium">
                            {new Date(purchasedAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </span>
                    </div>
                    {supportUntil && (
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Support until:</span>
                            <span className={`font-medium ${isSupportActive ? 'text-green-600 dark:text-green-400' : 'text-destructive'}`}>
                                {new Date(supportUntil).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </span>
                        </div>
                    )}
                </div>

                {/* Support Status Alert */}
                {supportUntil && (
                    isSupportActive ? (
                        <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                            <AlertDescription className="text-green-700 dark:text-green-300">
                                Your support is active. You can receive updates and assistance from the seller.
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <Alert variant="destructive">
                            <Clock className="h-4 w-4" />
                            <AlertDescription>
                                Support has expired. Renew to get updates and assistance.
                            </AlertDescription>
                        </Alert>
                    )
                )}

                {/* Usage Info */}
                <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                        <strong>How to use:</strong> Provide this purchase code when contacting support, 
                        activating the product, or verifying your license with the seller.
                    </AlertDescription>
                </Alert>
            </CardContent>
        </Card>
    );
}

/**
 * Purchase Code List Component
 * Displays multiple purchase codes in a table format
 */
interface PurchaseCodeItem {
    id: number;
    purchase_code: string;
    license_type: 'regular' | 'extended';
    product_name: string;
    product_slug: string;
    seller_name: string;
    purchased_at: string;
    support_until?: string | null;
}

interface PurchaseCodeListProps {
    items: PurchaseCodeItem[];
}

export function PurchaseCodeList({ items }: PurchaseCodeListProps) {
    const [, copy] = useClipboard();
    const [copiedId, setCopiedId] = useState<number | null>(null);

    const handleCopy = (code: string, id: number) => {
        copy(code.toUpperCase());
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    if (items.length === 0) {
        return (
            <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                    <Shield className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No purchase codes yet</p>
                    <p className="text-sm text-muted-foreground">
                        Your purchase codes will appear here after your first order
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Your Purchase Codes</CardTitle>
                <CardDescription>
                    Copy these codes to verify your purchases with sellers
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {items.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between rounded-lg border p-4"
                        >
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-medium">{item.product_name}</span>
                                    <Badge variant={item.license_type === 'extended' ? 'default' : 'secondary'} className="text-xs">
                                        {item.license_type}
                                    </Badge>
                                </div>
                                <p className="font-mono text-sm text-muted-foreground">
                                    {item.purchase_code.toUpperCase()}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    by {item.seller_name} • {new Date(item.purchased_at).toLocaleDateString()}
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleCopy(item.purchase_code, item.id)}
                                className="gap-2"
                            >
                                {copiedId === item.id ? (
                                    <>
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        Copied
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4" />
                                        Copy
                                    </>
                                )}
                            </Button>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

export default PurchaseCodeDisplay;
