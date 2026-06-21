import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle, ExternalLink, Save, Shield } from 'lucide-react';
import { useState } from 'react';

interface GtmSettingsProps {
    initialGtmId?: string;
}

export default function GtmSettings({ initialGtmId = '' }: GtmSettingsProps) {
    const [gtmId, setGtmId] = useState(initialGtmId ?? '');
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState<{
        type: 'success' | 'error';
        text: string;
    } | null>(null);

    const handleSave = async () => {
        setIsSaving(true);
        setMessage(null);

        try {
            const response = await fetch('/api/admin/settings/gtm', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
                body: JSON.stringify({ gtm_container_id: gtmId || null }),
            });

            const data = await response.json();

            if (data.success) {
                setMessage({ type: 'success', text: data.message });
            } else {
                setMessage({ type: 'error', text: data.message });
            }
        } catch {
            setMessage({
                type: 'error',
                text: 'Failed to save GTM settings.',
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-blue-500" />
                    Google Tag Manager
                </CardTitle>
                <CardDescription>
                    Configure your Google Tag Manager container to track
                    analytics across all pages.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-3">
                    <Label htmlFor="gtm-container-id">GTM Container ID</Label>
                    <Input
                        id="gtm-container-id"
                        placeholder="GTM-XXXXXXX"
                        value={gtmId}
                        onChange={(e) => setGtmId(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                        Find your container ID in your{' '}
                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                            Google Tag Manager
                            <ExternalLink className="h-3 w-3" />
                        </span>{' '}
                        dashboard. It follows the format{' '}
                        <code className="rounded bg-muted px-1">
                            GTM-XXXXXXX
                        </code>
                        .
                    </p>
                </div>

                {gtmId && (
                    <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-400/30 dark:bg-blue-900/10">
                        <p className="text-sm text-muted-foreground">
                            GTM script will be injected on{' '}
                            <strong>every page</strong> (both React SPA routes
                            and Blade-rendered pages) using container ID:{' '}
                            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">
                                {gtmId}
                            </code>
                        </p>
                    </div>
                )}

                {message && (
                    <div
                        className={`rounded-lg border p-4 ${
                            message.type === 'success'
                                ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-400/30 dark:bg-green-900/10 dark:text-green-300'
                                : 'border-red-200 bg-red-50 text-red-800 dark:border-red-400/30 dark:bg-red-900/10 dark:text-red-300'
                        }`}
                    >
                        <div className="flex items-center gap-2">
                            {message.type === 'success' ? (
                                <CheckCircle className="h-5 w-5" />
                            ) : (
                                <Shield className="h-5 w-5" />
                            )}
                            <span>{message.text}</span>
                        </div>
                    </div>
                )}

                <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                    <Save className="mr-2 h-4 w-4" />
                    {isSaving ? 'Saving...' : 'Save GTM Settings'}
                </Button>
            </CardContent>
        </Card>
    );
}
