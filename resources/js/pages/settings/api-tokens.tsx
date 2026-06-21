/**
 * API Tokens Settings Page
 * Allows sellers to manage their API tokens for purchase verification
 */

import HeadingSmall from '@/components/heading-small';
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle,
    Copy,
    Eye,
    EyeOff,
    Key,
    Plus,
    Shield,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

interface ApiToken {
    id: number;
    name: string;
    token: string;
    abilities: string[];
    last_used_at: string | null;
    created_at: string;
    expires_at: string | null;
}

interface ApiTokensProps {
    tokens: ApiToken[];
}

interface FlashData {
    success?: string;
    error?: string;
    info?: string;
    warning?: string;
    token?: string;
}

interface PageProps extends SharedData {
    flash?: FlashData;
    tokens?: ApiToken[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'API Tokens',
        href: '/settings/api-tokens',
    },
];

export default function ApiTokens({ tokens: initialTokens }: ApiTokensProps) {
    const page = usePage<PageProps>();
    const { auth } = page.props;
    const flash = page.props.flash;
    const tokens = page.props.tokens || initialTokens;

    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [showToken, setShowToken] = useState(true);
    const [copied, setCopied] = useState(false);

    // Use flash token if available (after redirect), otherwise null
    const newToken = flash?.token || null;
    // Show token dialog if we have a new token
    const showTokenDialog = Boolean(newToken);

    const isSeller = auth.seller?.is_approved;

    const createForm = useForm({
        name: '',
        abilities: ['verify-purchase'],
    });

    const deleteForm = useForm({});

    const handleCreateToken = () => {
        createForm.post('/settings/api-tokens');
    };

    const handleDeleteToken = (tokenId: number) => {
        if (confirm('Are you sure you want to delete this token? This action cannot be undone.')) {
            deleteForm.delete(`/settings/api-tokens/${tokenId}`);
        }
    };

    const copyToken = () => {
        if (newToken) {
            navigator.clipboard.writeText(newToken);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const closeTokenDialog = () => {
        // Refresh to clear flash data
        window.location.href = '/settings/api-tokens';
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'Never';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (!isSeller) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <SettingsLayout>
                    <div className="flex flex-col items-center justify-center py-12">
                        <Shield className="h-16 w-16 text-muted-foreground mb-4" />
                        <h2 className="text-xl font-semibold mb-2">Seller Account Required</h2>
                        <p className="text-muted-foreground text-center max-w-md">
                            API tokens are only available for approved sellers.
                            Apply for a seller account to access this feature.
                        </p>
                    </div>
                </SettingsLayout>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <SettingsLayout>
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <HeadingSmall
                            title="API Tokens"
                            description="Manage API tokens for purchase verification"
                        />
                        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create Token
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Create API Token</DialogTitle>
                                    <DialogDescription>
                                        Create a new API token for verifying purchases.
                                        Give it a descriptive name to identify its purpose.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Token Name</Label>
                                        <Input
                                            id="name"
                                            placeholder="e.g., Production Verification"
                                            value={createForm.data.name}
                                            onChange={(e) => createForm.setData('name', e.target.value)}
                                        />
                                        {createForm.errors.name && (
                                            <p className="text-sm text-destructive">{createForm.errors.name}</p>
                                        )}
                                    </div>
                                    <Alert>
                                        <Shield className="h-4 w-4" />
                                        <AlertDescription className="text-sm">
                                            This token will have <strong>purchase verification</strong> permissions only.
                                            It can only verify purchases for your products.
                                        </AlertDescription>
                                    </Alert>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleCreateToken}
                                        disabled={createForm.processing || !createForm.data.name}
                                    >
                                        Create Token
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Info Alert */}
                    <Alert>
                        <Key className="h-4 w-4" />
                        <AlertDescription>
                            API tokens allow you to verify purchase codes programmatically.
                            Keep your tokens secure and never share them publicly.
                            <a href="/docs/api/purchase-verification" className="ml-1 underline font-medium">
                                View API documentation
                            </a>
                        </AlertDescription>
                    </Alert>

                    {/* Tokens Table */}
                    {tokens.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Key className="h-12 w-12 text-muted-foreground mb-4" />
                                <p className="text-muted-foreground mb-4">No API tokens yet</p>
                                <Button onClick={() => setShowCreateDialog(true)}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create Your First Token
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card>
                            <CardHeader>
                                <CardTitle>Your Tokens</CardTitle>
                                <CardDescription>
                                    Manage your API tokens. Tokens are shown only once when created.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Abilities</TableHead>
                                            <TableHead>Last Used</TableHead>
                                            <TableHead>Created</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {tokens.map((token) => (
                                            <TableRow key={token.id}>
                                                <TableCell className="font-medium">
                                                    <div className="flex items-center gap-2">
                                                        <Key className="h-4 w-4 text-muted-foreground" />
                                                        {token.name}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex gap-1">
                                                        {token.abilities.map((ability) => (
                                                            <Badge key={ability} variant="secondary" className="text-xs">
                                                                {ability}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {formatDate(token.last_used_at)}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {formatDate(token.created_at)}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDeleteToken(token.id)}
                                                        className="text-destructive hover:text-destructive"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {/* Security Tips */}
                    <Card className="border-2 border-primary/20 bg-primary/5">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Shield className="h-5 w-5 text-primary" />
                                Security Best Practices
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2 text-sm">
                                <li className="flex items-start gap-2">
                                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                                    <span>Never expose API tokens in client-side code or public repositories</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                                    <span>Use environment variables to store tokens securely</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                                    <span>Rotate tokens periodically for enhanced security</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                                    <span>Delete tokens that are no longer needed</span>
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>

                {/* New Token Display Dialog */}
                <Dialog open={showTokenDialog} onOpenChange={(open) => {
                    if (!open) {
                        closeTokenDialog();
                    }
                }}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-green-500" />
                                Token Created Successfully
                            </DialogTitle>
                            <DialogDescription>
                                Please copy your new API token now. You won't be able to see it again!
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    This is the only time you'll see this token. Store it securely!
                                </AlertDescription>
                            </Alert>
                            <div className="space-y-2">
                                <Label>Your API Token</Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        readOnly
                                        value={newToken || ''}
                                        className="font-mono text-sm"
                                        type={showToken ? 'text' : 'password'}
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setShowToken(!showToken)}
                                    >
                                        {showToken ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </Button>
                                    <Button variant="outline" size="icon" onClick={copyToken}>
                                        {copied ? (
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                                {copied && (
                                    <p className="text-sm text-green-600 flex items-center gap-1">
                                        <CheckCircle className="h-3 w-3" />
                                        Copied to clipboard!
                                    </p>
                                )}
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={closeTokenDialog}>
                                Done
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </SettingsLayout>
        </AppLayout>
    );
}
