import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ImageUpload } from '@/components/ui/image-upload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Clock, MapPin, Save, Video } from 'lucide-react';
import { useState, useMemo } from 'react';
import axios from 'axios';

interface EventCategory {
    id: number;
    name: string;
}

interface Event {
    id: number;
    title: string;
    slug: string;
    description: string;
    content: string;
    category_id: number | null;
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

interface EventEditProps {
    event: Event;
    categories: EventCategory[];
}

export default function EventEdit({ event, categories }: EventEditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Admin', href: '/admin/dashboard' },
        { title: 'Events', href: '/admin/events' },
        { title: 'Edit Event', href: `/admin/events/${event.id}/edit` },
    ];

    const [formData, setFormData] = useState({
        title: event.title,
        slug: event.slug,
        description: event.description,
        content: event.content || '',
        category_id: event.category_id ? String(event.category_id) : '',
        event_type: event.event_type,
        location_type: event.location_type,
        location: event.location || '',
        virtual_link: event.virtual_link || '',
        starts_at: event.starts_at.slice(0, 16),
        ends_at: event.ends_at.slice(0, 16),
        timezone: event.timezone,
        registration_link: event.registration_link || '',
        max_attendees: event.max_attendees ? String(event.max_attendees) : '',
        featured_image: event.featured_image || '',
        featured_image_file: null as File | null,
        status: event.status,
        is_featured: event.is_featured,
        is_recurring: event.is_recurring,
        recurrence_pattern: event.recurrence_pattern || '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Get current datetime in format required by datetime-local input
    const now = useMemo(() => {
        const date = new Date();
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
        return date.toISOString().slice(0, 16);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Client-side validation for required fields
        const validationErrors: Record<string, string> = {};
        if (!formData.title.trim()) {
            validationErrors.title = 'The title field is required.';
        }
        if (!formData.description.trim()) {
            validationErrors.description = 'The description field is required.';
        }
        if (!formData.starts_at) {
            validationErrors.starts_at = 'The start date/time field is required.';
        }
        if (!formData.ends_at) {
            validationErrors.ends_at = 'The end date/time field is required.';
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        // Use FormData for file upload support
        const submitData = new FormData();
        submitData.append('_method', 'PUT');
        submitData.append('title', formData.title);
        submitData.append('slug', formData.slug || '');
        submitData.append('description', formData.description);
        submitData.append('content', formData.content || '');
        if (formData.category_id) {
            submitData.append('category_id', formData.category_id);
        }
        submitData.append('event_type', formData.event_type);
        submitData.append('location_type', formData.location_type);
        submitData.append('location', formData.location || '');
        submitData.append('virtual_link', formData.virtual_link || '');
        submitData.append('starts_at', formData.starts_at);
        submitData.append('ends_at', formData.ends_at);
        submitData.append('timezone', formData.timezone);
        submitData.append('registration_link', formData.registration_link || '');
        if (formData.max_attendees) {
            submitData.append('max_attendees', formData.max_attendees);
        }
        submitData.append('featured_image', formData.featured_image || '');
        submitData.append('status', formData.status);
        submitData.append('is_featured', formData.is_featured ? '1' : '0');
        submitData.append('is_recurring', formData.is_recurring ? '1' : '0');
        if (formData.recurrence_pattern) {
            submitData.append('recurrence_pattern', formData.recurrence_pattern);
        }

        // Append file if selected
        if (formData.featured_image_file) {
            submitData.append('featured_image_file', formData.featured_image_file);
        }

        try {
            await axios.post(`/api/admin/events/${event.id}`, submitData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            router.visit('/admin/events');
        } catch (err) {
            const error = err as { response?: { data?: { errors?: Record<string, string>; message?: string } } };
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
            } else if (error.response?.data?.message) {
                setErrors({ general: error.response.data.message });
            } else {
                setErrors({ general: 'An error occurred while saving the event.' });
            }
            setIsSubmitting(false);
        }
    };

    const eventTypes = [
        { value: 'webinar', label: 'Webinar', icon: Video },
        { value: 'workshop', label: 'Workshop', icon: Calendar },
        { value: 'conference', label: 'Conference', icon: Calendar },
        { value: 'meetup', label: 'Meetup', icon: MapPin },
        { value: 'other', label: 'Other', icon: Calendar },
    ];

    const timezones = [
        'UTC',
        'America/New_York',
        'America/Chicago',
        'America/Denver',
        'America/Los_Angeles',
        'Europe/London',
        'Europe/Paris',
        'Europe/Berlin',
        'Asia/Tokyo',
        'Asia/Singapore',
        'Australia/Sydney',
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit: ${event.title}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" onClick={() => router.visit('/admin/events')}>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                Edit Event
                            </h1>
                            <p className="text-muted-foreground">
                                Update event details and settings.
                            </p>
                        </div>
                    </div>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                        <Save className="mr-2 h-4 w-4" />
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5" />
                                    Event Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">
                                        Title <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="title"
                                        value={formData.title}
                                        onChange={(e) =>
                                            setFormData({ ...formData, title: e.target.value })
                                        }
                                        className={errors.title ? 'border-destructive' : ''}
                                    />
                                    {errors.title && (
                                        <p className="text-sm text-destructive">{errors.title}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="slug">Slug</Label>
                                    <Input
                                        id="slug"
                                        value={formData.slug}
                                        onChange={(e) =>
                                            setFormData({ ...formData, slug: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">
                                        Description <span className="text-destructive">*</span>
                                    </Label>
                                    <Textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) =>
                                            setFormData({ ...formData, description: e.target.value })
                                        }
                                        rows={3}
                                        className={errors.description ? 'border-destructive' : ''}
                                    />
                                    {errors.description && (
                                        <p className="text-sm text-destructive">{errors.description}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="content">Full Content</Label>
                                    <RichTextEditor
                                        value={formData.content}
                                        onChange={(value) =>
                                            setFormData({ ...formData, content: value })
                                        }
                                        placeholder="Detailed event description, agenda, speakers, etc."
                                        minHeight="250px"
                                        maxHeight="400px"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="h-5 w-5" />
                                    Date & Time
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="starts_at">
                                            Start Date/Time <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            id="starts_at"
                                            type="datetime-local"
                                            min={now}
                                            value={formData.starts_at}
                                            onChange={(e) =>
                                                setFormData({ ...formData, starts_at: e.target.value })
                                            }
                                            className={errors.starts_at ? 'border-destructive' : ''}
                                        />
                                        {errors.starts_at && (
                                            <p className="text-sm text-destructive">{errors.starts_at}</p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="ends_at">
                                            End Date/Time <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            id="ends_at"
                                            type="datetime-local"
                                            min={formData.starts_at || now}
                                            value={formData.ends_at}
                                            onChange={(e) =>
                                                setFormData({ ...formData, ends_at: e.target.value })
                                            }
                                            className={errors.ends_at ? 'border-destructive' : ''}
                                        />
                                        {errors.ends_at && (
                                            <p className="text-sm text-destructive">{errors.ends_at}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="timezone">Timezone</Label>
                                    <Select
                                        value={formData.timezone}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, timezone: value })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {timezones.map((tz) => (
                                                <SelectItem key={tz} value={tz}>
                                                    {tz}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="h-5 w-5" />
                                    Location
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="location_type">Location Type</Label>
                                    <Select
                                        value={formData.location_type}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, location_type: value as 'virtual' | 'in_person' | 'hybrid' })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="virtual">Virtual</SelectItem>
                                            <SelectItem value="in_person">In-Person</SelectItem>
                                            <SelectItem value="hybrid">Hybrid</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {(formData.location_type === 'in_person' || formData.location_type === 'hybrid') && (
                                    <div className="space-y-2">
                                        <Label htmlFor="location">Physical Location</Label>
                                        <Input
                                            id="location"
                                            value={formData.location}
                                            onChange={(e) =>
                                                setFormData({ ...formData, location: e.target.value })
                                            }
                                        />
                                    </div>
                                )}

                                {(formData.location_type === 'virtual' || formData.location_type === 'hybrid') && (
                                    <div className="space-y-2">
                                        <Label htmlFor="virtual_link">Virtual Link</Label>
                                        <Input
                                            id="virtual_link"
                                            value={formData.virtual_link}
                                            onChange={(e) =>
                                                setFormData({ ...formData, virtual_link: e.target.value })
                                            }
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Publishing</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={formData.status}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, status: value as 'draft' | 'published' | 'cancelled' | 'completed' })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="published">Published</SelectItem>
                                            <SelectItem value="cancelled">Cancelled</SelectItem>
                                            <SelectItem value="completed">Completed</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_featured"
                                        checked={formData.is_featured}
                                        onCheckedChange={(checked) =>
                                            setFormData({ ...formData, is_featured: checked as boolean })
                                        }
                                    />
                                    <Label htmlFor="is_featured">Featured Event</Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Event Type & Category</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="event_type">Event Type</Label>
                                    <Select
                                        value={formData.event_type}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, event_type: value as 'webinar' | 'workshop' | 'conference' | 'meetup' | 'other' })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {eventTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="category_id">Category</Label>
                                    <Select
                                        value={formData.category_id}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, category_id: value })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((category) => (
                                                <SelectItem key={category.id} value={String(category.id)}>
                                                    {category.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Registration</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="registration_link">Registration Link</Label>
                                    <Input
                                        id="registration_link"
                                        value={formData.registration_link}
                                        onChange={(e) =>
                                            setFormData({ ...formData, registration_link: e.target.value })
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="max_attendees">Max Attendees</Label>
                                    <Input
                                        id="max_attendees"
                                        type="number"
                                        min={1}
                                        value={formData.max_attendees}
                                        onChange={(e) =>
                                            setFormData({ ...formData, max_attendees: e.target.value })
                                        }
                                        placeholder="Unlimited if empty"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Featured Image</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ImageUpload
                                    value={formData.featured_image}
                                    onChange={(url) =>
                                        setFormData(prev => ({ ...prev, featured_image: url }))
                                    }
                                    onFileSelect={(file) =>
                                        setFormData(prev => ({ ...prev, featured_image_file: file }))
                                    }
                                    previewUrl={event.featured_image || undefined}
                                    placeholder="Enter image URL or upload a file"
                                />
                            </CardContent>
                        </Card>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
