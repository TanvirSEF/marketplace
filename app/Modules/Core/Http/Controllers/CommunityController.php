<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Community\Models\BlogCategory;
use App\Modules\Community\Models\BlogPost;
use App\Modules\Community\Models\Event;
use App\Modules\Community\Models\SuccessStory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommunityController extends Controller
{
    /**
     * Display the blog index page.
     */
    public function blog(Request $request): Response
    {
        $categorySlug = $request->get('category');
        
        $postsQuery = BlogPost::with(['category', 'author'])
            ->published()
            ->orderByDesc('is_featured')
            ->orderByDesc('published_at');

        if ($categorySlug) {
            $postsQuery->whereHas('category', function ($query) use ($categorySlug) {
                $query->where('slug', $categorySlug);
            });
        }

        $posts = $postsQuery->paginate(12);
        
        $featuredPost = BlogPost::with(['category', 'author'])
            ->published()
            ->featured()
            ->latest('published_at')
            ->first();

        // If no featured post, get the latest published post
        if (!$featuredPost) {
            $featuredPost = BlogPost::with(['category', 'author'])
                ->published()
                ->latest('published_at')
                ->first();
        }

        $categories = BlogCategory::active()
            ->ordered()
            ->withCount(['posts' => function ($query) {
                $query->where('status', 'published')
                    ->whereNotNull('published_at')
                    ->where('published_at', '<=', now());
            }])
            ->get()
            ->map(function ($category) {
                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'count' => $category->posts_count,
                ];
            });

        return Inertia::render('blog/index', [
            'posts' => $posts->map(fn ($post) => $this->formatBlogPost($post)),
            'featuredPost' => $featuredPost ? $this->formatBlogPost($featuredPost) : null,
            'categories' => $categories,
        ]);
    }

    /**
     * Display a single blog post.
     */
    public function blogShow(string $slug): Response
    {
        $post = BlogPost::with(['category', 'author', 'tags'])
            ->where('slug', $slug)
            ->published()
            ->firstOrFail();

        // Increment view count
        $post->increment('view_count');

        $relatedPosts = BlogPost::with(['category', 'author'])
            ->published()
            ->where('id', '!=', $post->id)
            ->where('category_id', $post->category_id)
            ->latest('published_at')
            ->take(3)
            ->get();

        return Inertia::render('blog/show', [
            'post' => $this->formatBlogPost($post, true),
            'relatedPosts' => $relatedPosts->map(fn ($p) => $this->formatBlogPost($p)),
        ]);
    }

    /**
     * Redirect to the external forum.
     */
    public function forum(): RedirectResponse
    {
        return redirect()->away('https://forum.devmarketplace.com');
    }

    /**
     * Display the community guidelines page.
     */
    public function guidelines(): Response
    {
        return Inertia::render('guidelines', [
            'lastUpdated' => 'February 13, 2026',
        ]);
    }

    /**
     * Display the success stories page.
     */
    public function successStories(): Response
    {
        $stories = SuccessStory::published()
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->get();

        // Calculate stats from actual data
        $totalEarnings = SuccessStory::published()->sum('earnings_amount');
        $topEarnersCount = SuccessStory::published()
            ->where('earnings_amount', '>=', 100000)
            ->count();

        $stats = [
            'totalEarnings' => $this->formatEarnings($totalEarnings),
            'successStories' => $stories->count(),
            'topEarners' => $topEarnersCount.'+',
            'countries' => '92',
        ];

        return Inertia::render('success-stories', [
            'stories' => $stories->map(fn ($story) => $this->formatSuccessStory($story)),
            'stats' => $stats,
        ]);
    }

    /**
     * Display the events page.
     */
    public function events(): Response
    {
        $upcomingEvents = Event::with(['category'])
            ->published()
            ->upcoming()
            ->orderBy('starts_at')
            ->get();

        $pastEvents = Event::with(['category'])
            ->published()
            ->past()
            ->orderByDesc('starts_at')
            ->take(6)
            ->get();

        $featuredEvent = Event::with(['category'])
            ->published()
            ->featured()
            ->upcoming()
            ->first();

        // If no featured event, get the next upcoming event
        if (!$featuredEvent && $upcomingEvents->isNotEmpty()) {
            $featuredEvent = $upcomingEvents->first();
            $otherEvents = $upcomingEvents->skip(1);
        } else {
            $otherEvents = $upcomingEvents->filter(fn ($e) => $e->id !== $featuredEvent?->id);
        }

        return Inertia::render('events', [
            'featuredEvent' => $featuredEvent ? $this->formatEvent($featuredEvent) : null,
            'upcomingEvents' => $otherEvents->map(fn ($e) => $this->formatEvent($e)),
            'pastEvents' => $pastEvents->map(fn ($e) => $this->formatEvent($e)),
        ]);
    }

    /**
     * Format a blog post for the frontend.
     */
    protected function formatBlogPost(BlogPost $post, bool $includeContent = false): array
    {
        $data = [
            'id' => $post->id,
            'slug' => $post->slug,
            'title' => $post->title,
            'excerpt' => $post->excerpt,
            'featuredImage' => $post->featured_image,
            'category' => $post->category ? [
                'id' => $post->category->id,
                'name' => $post->category->name,
                'slug' => $post->category->slug,
            ] : null,
            'author' => $post->author ? [
                'id' => $post->author->id,
                'name' => $post->author->name,
                'avatar' => $post->author->avatar_url ?? 'https://ui-avatars.com/api/?name='.urlencode($post->author->name).'&background=6366f1&color=fff',
                'role' => 'Author',
            ] : null,
            'publishedAt' => $post->published_at?->toISOString(),
            'readTime' => $post->read_time,
            'featured' => $post->is_featured,
        ];

        if ($includeContent) {
            $data['content'] = $post->content;
        }

        return $data;
    }

    /**
     * Format a success story for the frontend.
     */
    protected function formatSuccessStory(SuccessStory $story): array
    {
        return [
            'id' => $story->id,
            'title' => $story->title,
            'name' => $story->seller_name,
            'avatar' => $story->seller_avatar,
            'location' => $story->location,
            'role' => $story->role,
            'earnings' => $this->formatEarningsShort($story->earnings_amount),
            'timeToSuccess' => $story->time_to_success,
            'story' => $story->story_content,
            'products' => $story->products_count,
            'totalSales' => $story->total_sales,
            'featured' => $story->is_featured,
            'quote' => $story->quote,
        ];
    }

    /**
     * Format an event for the frontend.
     */
    protected function formatEvent(Event $event): array
    {
        return [
            'id' => $event->id,
            'title' => $event->title,
            'description' => $event->description,
            'type' => $event->event_type,
            'startDate' => $event->starts_at?->toISOString(),
            'endDate' => $event->ends_at?->toISOString(),
            'location' => $event->location,
            'image' => $event->featured_image,
            'attendees' => $event->registered_count,
            'isVirtual' => in_array($event->location_type, ['virtual', 'hybrid']),
            'registrationUrl' => $event->registration_link,
            'recordingUrl' => $event->recording_url,
            'featured' => $event->is_featured,
        ];
    }

    /**
     * Format earnings for display (e.g., "$47.2M+").
     */
    protected function formatEarnings(float $amount): string
    {
        if ($amount >= 1000000) {
            return '$'.number_format($amount / 1000000, 1).'M+';
        } elseif ($amount >= 1000) {
            return '$'.number_format($amount / 1000, 0).'K+';
        }

        return '$'.number_format($amount, 0).'+';
    }

    /**
     * Format earnings in short form (e.g., "$2.4M").
     */
    protected function formatEarningsShort(?float $amount): string
    {
        if (!$amount) {
            return '$0';
        }

        if ($amount >= 1000000) {
            return '$'.number_format($amount / 1000000, 1).'M';
        } elseif ($amount >= 1000) {
            return '$'.number_format($amount / 1000, 0).'K';
        }

        return '$'.number_format($amount, 0);
    }
}
