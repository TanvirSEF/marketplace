import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
    CheckCircle2,
    Clock,
    Download,
    LucideIcon,
    RefreshCw,
    Shield,
} from 'lucide-react';

interface KeyFeature {
    icon?: string;
    title: string;
    description: string;
}

interface KeyFeaturesProps {
    features: KeyFeature[];
    className?: string;
    variant?: 'card' | 'list';
}

/**
 * KeyFeatures - Display product key features/highlights
 *
 * Features:
 * - Card or list layout variants
 * - Icon support (predefined or custom)
 * - Responsive grid layout
 * - Clean, accessible design
 */
export function KeyFeatures({
    features,
    className,
    variant = 'list',
}: KeyFeaturesProps) {
    // Map of common icon names to Lucide icons
    const iconMap: Record<string, LucideIcon> = {
        download: Download,
        refresh: RefreshCw,
        shield: Shield,
        clock: Clock,
        check: CheckCircle2,
    };

    const getIcon = (iconName?: string): LucideIcon => {
        if (!iconName) return CheckCircle2;
        return iconMap[iconName.toLowerCase()] || CheckCircle2;
    };

    if (variant === 'list') {
        return (
            <Card className={className}>
                <CardContent className="p-4">
                    <ul className="space-y-3 text-sm">
                        {features.map((feature, index) => {
                            const Icon = getIcon(feature.icon);
                            return (
                                <li
                                    key={index}
                                    className="flex items-start gap-3"
                                >
                                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                    <div className="flex-1">
                                        <span className="font-medium">
                                            {feature.title}
                                        </span>
                                        {feature.description && (
                                            <p className="mt-0.5 text-muted-foreground">
                                                {feature.description}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </CardContent>
            </Card>
        );
    }

    return (
        <div
            className={cn(
                'grid gap-4 sm:grid-cols-2 lg:grid-cols-3',
                className,
            )}
        >
            {features.map((feature, index) => {
                const Icon = getIcon(feature.icon);
                return (
                    <Card
                        key={index}
                        className="border-2 transition-colors hover:border-primary/50"
                    >
                        <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-primary/10 p-2">
                                    <Icon className="h-5 w-5 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold">
                                        {feature.title}
                                    </h4>
                                    {feature.description && (
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {feature.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
