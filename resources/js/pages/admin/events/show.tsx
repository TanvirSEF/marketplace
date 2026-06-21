import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    Clock,
    Edit,
    Globe,
    MapPin,
    Star,
    Users,
    Video,
} from 'lucide-react';

interface EventCategory {
    id: number;
    name: string;
    slug: string;
    color: string;
}

interface Event {
    id: number;
    title: string;
    slug: string;
    description: string;
    content: string | null;
    category: EventCategory | null;
    event_type: 'webinar' | 'workshop' | 'conference' | 'meetup' | 'other';
    location_type: 'virtual' | 'in_person' | 'hybrid';
    location: string | null;
    virtual_link: string | null;
    starts_at: string;
    ends_at: string;
    timezone: string;
    registration_link: string | null;
    max_attendees: number | null;
    featured_image: string | null;
    status: 'draft' | 'published' | 'cancelled' | 'completed';
    is_featured: boolean;
    is_recurring: boolean;
    recurrence_pattern: string | null;
}

interface EventShowProps {
    event: Event;
}

const eventTypeLabels: Record<string, string> = {
    webinar: 'Webinar',
    workshop: 'Workshop',
    conference: 'Conference',
    meetup: 'Meetup',
    other: 'Other',
};

const statusColors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    draft: 'secondary',
    published: 'default',
    cancelled: 'destructive',
    completed: 'outline',
};

const locationTypeLabels: Record<string, string> = {
    virtual: 'Virtual',
    in_person: 'In Person',
    hybrid: 'Hybrid',
};

export default function EventShow({ event }: EventShowProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Admin', href: '/admin/dashboard' },
        { title: 'Events', href: '/admin/events' },
        { title: event.title, href: `/admin/events/${event.id}` },
    ];

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this event?')) {
            router.delete(`/api/admin/events/${event.id}`, {
                onSuccess: () => router.visit('/admin/events'),
            });
        }
    };

    const handleCancel = () => {
        if (confirm('Are you sure you want to cancel this event?')) {
            router.patch(`/api/admin/events/${event.id}/cancel`, {}, {
                onSuccess: () => router.reload(),
            });
        }
    };

    const handleToggleFeatured = () => {
        router.patch(`/api/admin/events/${event.id}/featured`, {}, {
            onSuccess: () => router.reload(),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={event.title} />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/admin/events">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-3xl font-bold tracking-tight">{event.title}</h1>
                                {event.is_featured && (
                                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                                )}
                            </div>
                            <p className="text-muted-foreground">{event.slug}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleToggleFeatured}>
                            <Star className={`mr-2 h-4 w-4 ${event.is_featured ? 'fill-current' : ''}`} />
                            {event.is_featured ? 'Unfeature' : 'Feature'}
                        </Button>
                        {event.status !== 'cancelled' && event.status !== 'completed' && (
                            <Button variant="outline" onClick={handleCancel}>
                                Cancel Event
                            </Button>
                        )}
                        <Button variant="outline" asChild>
                            <Link href={`/admin/events/${event.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </Link>
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            Delete
                        </Button>
                    </div>
                </div>

                {/* Status and Type Badges */}
                <div className="flex gap-2">
                    <Badge variant={statusColors[event.status]} className="text-sm">
                        {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                    </Badge>
                    <Badge variant="outline" className="text-sm">
                        {eventTypeLabels[event.event_type]}
                    </Badge>
                    <Badge variant="outline" className="text-sm">
                        {locationTypeLabels[event.location_type]}
                    </Badge>
                    {event.category && (
                        <Badge
                            variant="outline"
                            className="text-sm"
                            style={{ borderColor: event.category.color }}
                        >
                            <div
                                className="mr-2 h-2 w-2 rounded-full"
                                style={{ backgroundColor: event.category.color }}
                            />
                            {event.category.name}
                        </Badge>
                    )}
                </div>

                {/* Event Details Grid */}
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Date & Time Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Calendar className="h-4 w-4" />
                                Date & Time
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Clock className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">Starts</p>
                                    <p className="text-sm text-muted-foreground">
                                        {formatDate(event.starts_at)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Clock className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">Ends</p>
                                    <p className="text-sm text-muted-foreground">
                                        {formatDate(event.ends_at)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Globe className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">Timezone</p>
                                    <p className="text-sm text-muted-foreground">{event.timezone}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Location Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <MapPin className="h-4 w-4" />
                                Location
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="font-medium">Type</p>
                                <p className="text-sm text-muted-foreground">
                                    {locationTypeLabels[event.location_type]}
                                </p>
                            </div>
                            {event.location && (
                                <div>
                                    <p className="font-medium">Address</p>
                                    <p className="text-sm text-muted-foreground">{event.location}</p>
                                </div>
                            )}
                            {event.virtual_link && (
                                <div className="flex items-start gap-3">
                                    <Video className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className="font-medium">Virtual Link</p>
                                        <a
                                            href={event.virtual_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm text-primary hover:underline"
                                        >
                                            {event.virtual_link}
                                        </a>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Registration Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Users className="h-4 w-4" />
                                Registration
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {event.max_attendees && (
                                <div>
                                    <p className="font-medium">Max Attendees</p>
                                    <p className="text-sm text-muted-foreground">
                                        {event.max_attendees} people
                                    </p>
                                </div>
                            )}
                            {event.registration_link && (
                                <div>
                                    <p className="font-medium">Registration Link</p>
                                    <a
                                        href={event.registration_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-primary hover:underline"
                                    >
                                        {event.registration_link}
                                    </a>
                                </div>
                            )}
                            {event.is_recurring && (
                                <div>
                                    <p className="font-medium">Recurring</p>
                                    <p className="text-sm text-muted-foreground">
                                        {event.recurrence_pattern
                                            ? event.recurrence_pattern.charAt(0).toUpperCase() +
                                              event.recurrence_pattern.slice(1)
                                            : 'Yes'}
                                    </p>
                                </div>
                            )}
                            {!event.max_attendees &&
                                !event.registration_link &&
                                !event.is_recurring && (
                                    <p className="text-sm text-muted-foreground">
                                        No registration details available.
                                    </p>
                                )}
                        </CardContent>
                    </Card>

                    {/* Featured Image Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Featured Image</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {event.featured_image ? (
                                <img
                                    src={event.featured_image}
                                    alt={event.title}
                                    className="aspect-video w-full rounded-lg object-cover"
                                />
                            ) : (
                                <div className="flex aspect-video w-full items-center justify-center rounded-lg bg-muted">
                                    <p className="text-sm text-muted-foreground">
                                        No featured image
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Description Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Description</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="whitespace-pre-wrap text-muted-foreground">
                            {event.description}
                        </p>
                    </CardContent>
                </Card>

                {/* Content Card */}
                {event.content && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Content</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-sm max-w-none dark:prose-invert">
                                <p className="whitespace-pre-wrap text-muted-foreground">
                                    {event.content}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
