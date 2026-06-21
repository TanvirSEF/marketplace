import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar,
    CalendarDays,
    Edit,
    Eye,
    MoreHorizontal,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import axios from 'axios';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin/dashboard' },
    { title: 'Events', href: '/admin/events' },
];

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
    event_type: 'webinar' | 'workshop' | 'conference' | 'meetup' | 'other';
    location_type: 'virtual' | 'in_person' | 'hybrid';
    location: string | null;
    starts_at: string;
    ends_at: string;
    status: 'draft' | 'published' | 'cancelled' | 'completed';
    is_featured: boolean;
    category: EventCategory | null;
}

interface EventsProps {
    events: {
        data: Event[];
        current_page: number;
        last_page: number;
        total: number;
    };
    categories: EventCategory[];
    filters: {
        search?: string;
        status?: string;
        type?: string;
        upcoming?: string;
    };
}

const eventTypeLabels: Record<string, string> = {
    webinar: 'Webinar',
    workshop: 'Workshop',
    conference: 'Conference',
    meetup: 'Meetup',
    other: 'Other',
};

const statusColors: Record<string, string> = {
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

export default function EventsIndex({ events, filters }: EventsProps) {
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [typeFilter, setTypeFilter] = useState(filters.type || 'all');
    const [upcomingFilter, setUpcomingFilter] = useState(filters.upcoming || 'all');

    const handleSearch = () => {
        router.get(
            '/admin/events',
            {
                search: searchQuery || undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                type: typeFilter !== 'all' ? typeFilter : undefined,
                upcoming: upcomingFilter !== 'all' ? upcomingFilter : undefined,
            },
            { preserveState: true },
        );
    };

    const handleFilterChange = (filterType: string, value: string) => {
        const params: Record<string, string | undefined> = {
            search: searchQuery || undefined,
            status: filterType === 'status' ? (value !== 'all' ? value : undefined) : (statusFilter !== 'all' ? statusFilter : undefined),
            type: filterType === 'type' ? (value !== 'all' ? value : undefined) : (typeFilter !== 'all' ? typeFilter : undefined),
            upcoming: filterType === 'upcoming' ? (value !== 'all' ? value : undefined) : (upcomingFilter !== 'all' ? upcomingFilter : undefined),
        };

        if (filterType === 'status') setStatusFilter(value);
        if (filterType === 'type') setTypeFilter(value);
        if (filterType === 'upcoming') setUpcomingFilter(value);

        router.get('/admin/events', params, { preserveState: true });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleDelete = async (eventId: number) => {
        if (confirm('Are you sure you want to delete this event?')) {
            try {
                await axios.delete(`/api/admin/events/${eventId}`);
                router.reload();
            } catch (err) {
                const error = err as { response?: { data?: { message?: string } } };
                alert(error.response?.data?.message || 'Failed to delete event.');
            }
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Events Management" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Events</h1>
                        <p className="text-muted-foreground">
                            Manage events, webinars, workshops, and conferences.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/admin/events/categories">
                                <CalendarDays className="mr-2 h-4 w-4" />
                                Categories
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/admin/events/create">
                                <Plus className="mr-2 h-4 w-4" />
                                Create Event
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-4">
                            <div className="relative">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search events..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    className="pl-9"
                                />
                            </div>
                            <Select value={statusFilter} onValueChange={(value) => handleFilterChange('status', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="published">Published</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={typeFilter} onValueChange={(value) => handleFilterChange('type', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="webinar">Webinar</SelectItem>
                                    <SelectItem value="workshop">Workshop</SelectItem>
                                    <SelectItem value="conference">Conference</SelectItem>
                                    <SelectItem value="meetup">Meetup</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={upcomingFilter} onValueChange={(value) => handleFilterChange('upcoming', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Date" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Events</SelectItem>
                                    <SelectItem value="true">Upcoming Only</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Events Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Events
                            <Badge variant="secondary" className="ml-2">
                                {events.total} Total
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {events.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <Calendar className="mb-4 h-12 w-12 text-muted-foreground" />
                                <p className="text-lg font-medium text-muted-foreground">
                                    No events found
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {filters.search
                                        ? 'Try adjusting your search'
                                        : 'Create your first event to get started'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Event</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Category</TableHead>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="w-24">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {events.data.map((event) => (
                                            <TableRow key={event.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {event.is_featured && (
                                                            <Badge variant="outline" className="text-xs">
                                                                Featured
                                                            </Badge>
                                                        )}
                                                        <div>
                                                            <p className="font-medium">{event.title}</p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {locationTypeLabels[event.location_type]}
                                                                {event.location && ` • ${event.location}`}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline">
                                                        {eventTypeLabels[event.event_type]}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {event.category ? (
                                                        <div className="flex items-center gap-2">
                                                            <div
                                                                className="h-3 w-3 rounded-full"
                                                                style={{ backgroundColor: event.category.color }}
                                                            />
                                                            <span className="text-sm">{event.category.name}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-sm text-muted-foreground">No category</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        <p>{formatDate(event.starts_at)}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            to {formatDate(event.ends_at)}
                                                        </p>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={statusColors[event.status] as 'default' | 'secondary' | 'destructive' | 'outline'}>
                                                        {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="sm">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/admin/events/${event.id}`}>
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    View
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/admin/events/${event.id}/edit`}>
                                                                    <Edit className="mr-2 h-4 w-4" />
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                className="text-destructive"
                                                                onClick={() => handleDelete(event.id)}
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Delete
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {/* Pagination */}
                        {events.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-6 py-4">
                                <div className="text-sm text-muted-foreground">
                                    Page {events.current_page} of {events.last_page}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={events.current_page === 1}
                                        onClick={() =>
                                            router.get(
                                                '/admin/events',
                                                {
                                                    ...filters,
                                                    page: events.current_page - 1,
                                                },
                                                { preserveState: true },
                                            )
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={events.current_page === events.last_page}
                                        onClick={() =>
                                            router.get(
                                                '/admin/events',
                                                {
                                                    ...filters,
                                                    page: events.current_page + 1,
                                                },
                                                { preserveState: true },
                                            )
                                        }
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
