import { MarketplaceFooter } from '@/components/marketplace-footer';
import { MarketplaceHeader } from '@/components/marketplace-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { type Event } from '@/types';
import { Head } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    ExternalLink,
    MapPin,
    Monitor,
    Play,
    Users,
    Video,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface EventsPageProps {
    featuredEvent: Event | null;
    upcomingEvents: Event[];
    pastEvents: Event[];
}

const getEventTypeIcon = (type: Event['type']) => {
    switch (type) {
        case 'conference':
            return Users;
        case 'webinar':
            return Video;
        case 'workshop':
            return Monitor;
        case 'meetup':
            return MapPin;
        default:
            return Calendar;
    }
};

const getEventTypeColor = (type: Event['type']) => {
    switch (type) {
        case 'conference':
            return 'bg-purple-500/10 text-purple-600';
        case 'webinar':
            return 'bg-blue-500/10 text-blue-600';
        case 'workshop':
            return 'bg-emerald-500/10 text-emerald-600';
        case 'meetup':
            return 'bg-orange-500/10 text-orange-600';
        default:
            return 'bg-slate-500/10 text-slate-600';
    }
};

const formatEventDate = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const isSameDay = start.toDateString() === end.toDateString();

    if (isSameDay) {
        return {
            date: start.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
            }),
            time: `${start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} - ${end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
        };
    }

    return {
        date: `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
        time: null,
    };
};

const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
    const [timeLeft, setTimeLeft] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    });

    useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = new Date(targetDate).getTime() - new Date().getTime();
            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60),
                });
            }
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    return (
        <div className="flex gap-4">
            {[
                { value: timeLeft.days, label: 'Days' },
                { value: timeLeft.hours, label: 'Hours' },
                { value: timeLeft.minutes, label: 'Mins' },
                { value: timeLeft.seconds, label: 'Secs' },
            ].map((item) => (
                <div key={item.label} className="text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground md:h-16 md:w-16 md:text-xl">
                        {String(item.value).padStart(2, '0')}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                        {item.label}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default function EventsPage({
    featuredEvent,
    upcomingEvents,
    pastEvents,
}: EventsPageProps) {
    const featuredEventDate = featuredEvent
        ? formatEventDate(featuredEvent.startDate, featuredEvent.endDate)
        : null;

    return (
        <>
            <Head>
                <title>Events - Dev Market</title>
                <meta
                    name="description"
                    content="Join Dev Market events, webinars, workshops, and meetups. Learn from experts, network with peers, and grow your digital business."
                />
                <meta
                    name="keywords"
                    content="events, webinars, workshops, conferences, meetups, learning, networking"
                />
            </Head>

            <MarketplaceHeader />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-linear-to-b from-background to-muted/20 py-16 md:py-24">
                <div className="relative z-10 container">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                            <Calendar className="h-4 w-4" />
                            <span>Dev Market Events</span>
                        </div>
                        <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                            Learn, Connect &
                            <span className="block text-primary">Grow</span>
                        </h1>
                        <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg">
                            Join our events to learn from industry experts,
                            connect with fellow creators, and discover new
                            opportunities to grow your business.
                        </p>
                    </div>
                </div>

                {/* Background decoration */}
                <div className="absolute inset-0 -z-10 opacity-20">
                    <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
                    <div className="absolute top-1/3 right-1/4 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
                    <div className="absolute bottom-1/4 left-1/3 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
                </div>
            </section>

            {/* Featured Event */}
            {featuredEvent && (
                <section className="border-b py-12 md:py-16">
                    <div className="container">
                        <div className="mb-8 flex items-center gap-2">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
                            <Badge className="gap-1">
                                <Calendar className="h-3 w-3" />
                                Featured Event
                            </Badge>
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
                        </div>

                        <Card className="overflow-hidden border-2 border-primary/20">
                            <div className="grid lg:grid-cols-2">
                                <div className="relative aspect-video lg:aspect-auto">
                                    <img
                                        src={featuredEvent.image}
                                        alt={featuredEvent.title}
                                        className="h-full w-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:bg-gradient-to-r" />
                                    <div className="absolute left-4 bottom-4 lg:hidden">
                                        <Badge className="bg-white/90 text-black">
                                            {featuredEvent.type}
                                        </Badge>
                                    </div>
                                </div>
                                <CardContent className="flex flex-col justify-center p-8">
                                    <div className="mb-4 hidden items-center gap-2 lg:flex">
                                        <Badge
                                            className={getEventTypeColor(
                                                featuredEvent.type,
                                            )}
                                        >
                                            {featuredEvent.type}
                                        </Badge>
                                        {featuredEvent.isVirtual && (
                                            <Badge variant="outline">
                                                <Monitor className="mr-1 h-3 w-3" />
                                                Virtual
                                            </Badge>
                                        )}
                                    </div>
                                    <h2 className="mb-4 text-2xl font-bold md:text-3xl">
                                        {featuredEvent.title}
                                    </h2>
                                    <p className="mb-6 text-muted-foreground">
                                        {featuredEvent.description}
                                    </p>
                                    <div className="mb-6 grid gap-3 text-sm">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Calendar className="h-4 w-4" />
                                            {featuredEventDate?.date}
                                            {featuredEventDate?.time && (
                                                <span className="ml-2">
                                                    ({featuredEventDate.time})
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <MapPin className="h-4 w-4" />
                                            {featuredEvent.location}
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Users className="h-4 w-4" />
                                            {featuredEvent.attendees.toLocaleString()}{' '}
                                            attending
                                        </div>
                                    </div>
                                    <div className="mb-6">
                                        <p className="mb-3 text-sm font-medium">
                                            Starting in:
                                        </p>
                                        <CountdownTimer
                                            targetDate={featuredEvent.startDate}
                                        />
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        <Button asChild>
                                            <a
                                                href={featuredEvent.registrationUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="gap-2"
                                            >
                                                Register Now
                                                <ExternalLink className="h-4 w-4" />
                                            </a>
                                        </Button>
                                        <Button variant="outline">
                                            Add to Calendar
                                        </Button>
                                    </div>
                                </CardContent>
                            </div>
                        </Card>
                    </div>
                </section>
            )}

            {/* Upcoming Events */}
            <section className="border-b bg-muted/20 py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 flex items-center justify-between">
                        <div>
                            <h2 className="mb-2 text-3xl font-bold md:text-4xl">
                                Upcoming Events
                            </h2>
                            <p className="text-muted-foreground">
                                Don't miss these learning opportunities
                            </p>
                        </div>
                        <Button variant="outline" className="hidden md:flex">
                            View Calendar
                            <Calendar className="ml-2 h-4 w-4" />
                        </Button>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {upcomingEvents.map((event) => {
                            const eventDate = formatEventDate(
                                event.startDate,
                                event.endDate,
                            );
                            const EventIcon = getEventTypeIcon(event.type);

                            return (
                                <Card
                                    key={event.id}
                                    className="group flex flex-col overflow-hidden border-2 transition-all hover:border-primary/50 hover:shadow-lg"
                                >
                                    <div className="relative aspect-video overflow-hidden">
                                        <img
                                            src={event.image}
                                            alt={event.title}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                        <div className="absolute top-4 left-4">
                                            <Badge
                                                className={getEventTypeColor(
                                                    event.type,
                                                )}
                                            >
                                                <EventIcon className="mr-1 h-3 w-3" />
                                                {event.type}
                                            </Badge>
                                        </div>
                                        {event.isVirtual && (
                                            <div className="absolute top-4 right-4">
                                                <Badge
                                                    variant="secondary"
                                                    className="bg-white/90 text-black"
                                                >
                                                    <Monitor className="mr-1 h-3 w-3" />
                                                    Virtual
                                                </Badge>
                                            </div>
                                        )}
                                    </div>
                                    <CardHeader className="flex-1">
                                        <CardTitle className="line-clamp-2 text-lg">
                                            {event.title}
                                        </CardTitle>
                                        <CardDescription className="line-clamp-2">
                                            {event.description}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="pt-0">
                                        <div className="mb-4 space-y-2 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4" />
                                                {eventDate.date}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <MapPin className="h-4 w-4" />
                                                {event.location}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Users className="h-4 w-4" />
                                                {event.attendees.toLocaleString()}{' '}
                                                attending
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            asChild
                                        >
                                            <a
                                                href={event.registrationUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="gap-2"
                                            >
                                                Register
                                                <ArrowRight className="h-4 w-4" />
                                            </a>
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Event Types */}
            <section className="border-b py-16 md:py-24">
                <div className="container">
                    <div className="mb-12 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Types of Events
                        </h2>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            Something for everyone in our community
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                title: 'Conferences',
                                description:
                                    'Large-scale events with multiple speakers, workshops, and networking opportunities.',
                                icon: Users,
                                color: 'bg-purple-500/10 text-purple-600',
                            },
                            {
                                title: 'Webinars',
                                description:
                                    'Online presentations and discussions on specific topics, perfect for remote learning.',
                                icon: Video,
                                color: 'bg-blue-500/10 text-blue-600',
                            },
                            {
                                title: 'Workshops',
                                description:
                                    'Hands-on sessions where you learn by doing, with expert guidance and feedback.',
                                icon: Monitor,
                                color: 'bg-emerald-500/10 text-emerald-600',
                            },
                            {
                                title: 'Meetups',
                                description:
                                    'Casual in-person gatherings to network, share ideas, and build relationships.',
                                icon: MapPin,
                                color: 'bg-orange-500/10 text-orange-600',
                            },
                        ].map((type) => (
                            <Card
                                key={type.title}
                                className="group border-2 transition-all hover:border-primary/50"
                            >
                                <CardHeader>
                                    <div
                                        className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${type.color}`}
                                    >
                                        <type.icon className="h-6 w-6" />
                                    </div>
                                    <CardTitle className="text-lg">
                                        {type.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">
                                        {type.description}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Past Events */}
            {pastEvents.length > 0 && (
                <section className="border-b bg-muted/20 py-16 md:py-24">
                    <div className="container">
                        <div className="mb-12">
                            <h2 className="mb-2 text-3xl font-bold md:text-4xl">
                                Past Events
                            </h2>
                            <p className="text-muted-foreground">
                                Watch recordings of previous events
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            {pastEvents.map((event) => {
                                const eventDate = formatEventDate(
                                    event.startDate,
                                    event.endDate,
                                );
                                const EventIcon = getEventTypeIcon(event.type);

                                return (
                                    <Card
                                        key={event.id}
                                        className="group flex flex-col overflow-hidden border-2 transition-all hover:border-primary/50 md:flex-row"
                                    >
                                        <div className="relative aspect-video w-full md:aspect-auto md:w-48">
                                            <img
                                                src={event.image}
                                                alt={event.title}
                                                className="h-full w-full object-cover"
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                                                <Play className="h-12 w-12 text-white" />
                                            </div>
                                        </div>
                                        <div className="flex flex-1 flex-col">
                                            <CardHeader className="flex-1">
                                                <div className="mb-2 flex items-center gap-2">
                                                    <Badge
                                                        variant="secondary"
                                                        className={getEventTypeColor(
                                                            event.type,
                                                        )}
                                                    >
                                                        <EventIcon className="mr-1 h-3 w-3" />
                                                        {event.type}
                                                    </Badge>
                                                </div>
                                                <CardTitle className="text-lg">
                                                    {event.title}
                                                </CardTitle>
                                                <CardDescription className="line-clamp-2">
                                                    {event.description}
                                                </CardDescription>
                                            </CardHeader>
                                            <CardContent className="pt-0">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                        <Calendar className="h-4 w-4" />
                                                        {eventDate.date}
                                                    </div>
                                                    {event.recordingUrl && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <a
                                                                href={
                                                                    event.recordingUrl
                                                                }
                                                                className="gap-1"
                                                            >
                                                                <Play className="h-4 w-4" />
                                                                Watch
                                                            </a>
                                                        </Button>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Submit Event CTA */}
            <section className="border-t bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 py-16 md:py-24">
                <div className="container">
                    <div className="mx-auto max-w-4xl text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Have an Event to Share?
                        </h2>
                        <p className="mb-8 text-lg text-muted-foreground">
                            Hosting a workshop, webinar, or meetup? Let us know
                            and we'll help spread the word to our community.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Button size="lg" className="gap-2">
                                Submit an Event
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                            <Button size="lg" variant="outline">
                                Contact Events Team
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <MarketplaceFooter />
        </>
    );
}
