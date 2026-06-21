<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\Community\Models\Event;
use App\Modules\Community\Models\EventCategory;
use App\Modules\Core\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class EventManagementController extends Controller
{
    public function __construct(
        private readonly AuditLogService $auditLogService,
        private readonly FileUploadService $fileUploadService
    ) {}

    /**
     * List all events.
     */
    public function index(Request $request): Response
    {
        $query = Event::with(['category']);

        // Apply search filter
        if ($request->has('search') && $request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', '%'.$request->search.'%')
                    ->orWhere('description', 'like', '%'.$request->search.'%')
                    ->orWhere('location', 'like', '%'.$request->search.'%');
            });
        }

        // Apply status filter
        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        // Apply type filter
        if ($request->has('type') && $request->type) {
            $query->where('event_type', $request->type);
        }

        // Apply date range filter
        if ($request->has('upcoming') && $request->upcoming === 'true') {
            $query->where('starts_at', '>', now());
        }

        $events = $query->orderByDesc('starts_at')->paginate(20);
        $categories = EventCategory::active()->get();

        return Inertia::render('admin/events/index', [
            'events' => $events,
            'categories' => $categories,
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? 'all',
                'type' => $request->type ?? 'all',
                'upcoming' => $request->upcoming ?? 'all',
            ],
        ]);
    }

    /**
     * Show form to create a new event.
     */
    public function create(): Response
    {
        $categories = EventCategory::active()->get();

        return Inertia::render('admin/events/create', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a new event.
     */
    public function store(Request $request): \Illuminate\Http\JsonResponse
    {
        // Convert empty strings to null for optional fields with validation rules
        $request->merge([
            'category_id' => $request->category_id ?: null,
            'max_attendees' => $request->max_attendees ?: null,
            'recurrence_pattern' => $request->recurrence_pattern ?: null,
        ]);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:events,slug'],
            'description' => ['required', 'string', 'max:1000'],
            'content' => ['nullable', 'string'],
            'category_id' => ['nullable', 'exists:event_categories,id'],
            'event_type' => ['required', 'in:webinar,workshop,conference,meetup,other'],
            'location_type' => ['required', 'in:virtual,in_person,hybrid'],
            'location' => ['nullable', 'string', 'max:500'],
            'virtual_link' => ['nullable', 'string', 'max:2048'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'timezone' => ['required', 'string', 'max:50'],
            'registration_link' => ['nullable', 'string', 'max:2048'],
            'max_attendees' => ['nullable', 'integer', 'min:1'],
            'featured_image' => ['nullable', 'string', 'max:2048'],
            'featured_image_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,gif,webp,svg', 'max:5120'],
            'status' => ['required', 'in:draft,published,cancelled,completed'],
            'is_featured' => ['boolean'],
            'is_recurring' => ['boolean'],
            'recurrence_pattern' => ['nullable', 'in:daily,weekly,monthly'],
        ]);

        try {
            if (empty($validated['slug'])) {
                $validated['slug'] = Str::slug($validated['title']);
            }

            // Handle featured image file upload
            if ($request->hasFile('featured_image_file') && $request->file('featured_image_file')->isValid()) {
                $validated['featured_image'] = $this->fileUploadService->upload(
                    $request->file('featured_image_file'),
                    'events/featured-images'
                );
            }

            // Remove the file from validated data as it's not a model attribute
            unset($validated['featured_image_file']);

            $event = Event::create($validated);

            $this->auditLogService->log(
                $request->user()->id,
                'event_created',
                "Created event: {$event->title}",
                $event,
                null,
                $request
            );

            return response()->json([
                'success' => true,
                'message' => 'Event created successfully.',
                'data' => ['event_id' => $event->id],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Show a single event.
     */
    public function show(Event $event): Response
    {
        $event->load(['category', 'parentEvent']);

        return Inertia::render('admin/events/show', [
            'event' => $event,
        ]);
    }

    /**
     * Show form to edit an event.
     */
    public function edit(Event $event): Response
    {
        $event->load(['category', 'parentEvent']);
        $categories = EventCategory::active()->get();

        return Inertia::render('admin/events/edit', [
            'event' => $event,
            'categories' => $categories,
        ]);
    }

    /**
     * Update an event.
     */
    public function update(Request $request, Event $event): \Illuminate\Http\JsonResponse
    {
        // Convert empty strings to null for optional fields with validation rules
        $request->merge([
            'category_id' => $request->category_id ?: null,
            'max_attendees' => $request->max_attendees ?: null,
            'recurrence_pattern' => $request->recurrence_pattern ?: null,
        ]);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:events,slug,'.$event->id],
            'description' => ['required', 'string', 'max:1000'],
            'content' => ['nullable', 'string'],
            'category_id' => ['nullable', 'exists:event_categories,id'],
            'event_type' => ['required', 'in:webinar,workshop,conference,meetup,other'],
            'location_type' => ['required', 'in:virtual,in_person,hybrid'],
            'location' => ['nullable', 'string', 'max:500'],
            'virtual_link' => ['nullable', 'string', 'max:2048'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'timezone' => ['required', 'string', 'max:50'],
            'registration_link' => ['nullable', 'string', 'max:2048'],
            'max_attendees' => ['nullable', 'integer', 'min:1'],
            'featured_image' => ['nullable', 'string', 'max:2048'],
            'featured_image_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,gif,webp,svg', 'max:5120'],
            'status' => ['required', 'in:draft,published,cancelled,completed'],
            'is_featured' => ['boolean'],
            'is_recurring' => ['boolean'],
            'recurrence_pattern' => ['nullable', 'in:daily,weekly,monthly'],
        ]);

        try {
            // Handle featured image file upload
            if ($request->hasFile('featured_image_file') && $request->file('featured_image_file')->isValid()) {
                $validated['featured_image'] = $this->fileUploadService->upload(
                    $request->file('featured_image_file'),
                    'events/featured-images'
                );
            }

            // Remove the file from validated data as it's not a model attribute
            unset($validated['featured_image_file']);

            $event->update($validated);

            $this->auditLogService->log(
                $request->user()->id,
                'event_updated',
                "Updated event: {$event->title}",
                $event,
                null,
                $request
            );

            return response()->json([
                'success' => true,
                'message' => 'Event updated successfully.',
                'data' => ['event_id' => $event->id],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete an event.
     */
    public function destroy(Request $request, Event $event): \Illuminate\Http\JsonResponse
    {
        try {
            $title = $event->title;
            $event->delete();

            $this->auditLogService->log(
                $request->user()->id,
                'event_deleted',
                "Deleted event: {$title}",
                null,
                null,
                $request
            );

            return response()->json([
                'success' => true,
                'message' => 'Event deleted successfully.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Toggle featured status.
     */
    public function toggleFeatured(Request $request, Event $event): \Illuminate\Http\RedirectResponse
    {
        try {
            $event->update(['is_featured' => ! $event->is_featured]);

            $this->auditLogService->log(
                $request->user()->id,
                'event_featured_toggled',
                "Toggled featured status for: {$event->title}",
                $event,
                ['is_featured' => $event->is_featured],
                $request
            );

            $message = $event->is_featured ? 'Event marked as featured.' : 'Event removed from featured.';

            return redirect()->back()->with('success', $message);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Cancel an event.
     */
    public function cancel(Request $request, Event $event): \Illuminate\Http\RedirectResponse
    {
        try {
            if ($event->status === 'completed') {
                return redirect()->back()->with('error', 'Cannot cancel a completed event.');
            }

            $event->update(['status' => 'cancelled']);

            $this->auditLogService->log(
                $request->user()->id,
                'event_cancelled',
                "Cancelled event: {$event->title}",
                $event,
                null,
                $request
            );

            return redirect()->back()->with('success', 'Event cancelled successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * List event categories.
     */
    public function categories(Request $request): Response
    {
        $query = EventCategory::withCount('events');

        // Apply search filter
        if ($request->has('search') && $request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%'.$request->search.'%')
                    ->orWhere('slug', 'like', '%'.$request->search.'%');
            });
        }

        $categories = $query->orderBy('name')->paginate(20);

        return Inertia::render('admin/events/categories', [
            'categories' => $categories,
            'filters' => [
                'search' => $request->search ?? '',
            ],
        ]);
    }

    /**
     * Store a new event category.
     */
    public function storeCategory(Request $request): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:event_categories,slug'],
            'color' => ['nullable', 'string', 'max:7'],
            'is_active' => ['boolean'],
        ]);

        try {
            if (empty($validated['slug'])) {
                $validated['slug'] = Str::slug($validated['name']);
            }

            $category = EventCategory::create($validated);

            $this->auditLogService->log(
                $request->user()->id,
                'event_category_created',
                "Created event category: {$category->name}",
                $category,
                null,
                $request
            );

            return redirect()->back()->with('success', 'Category created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Update an event category.
     */
    public function updateCategory(Request $request, EventCategory $category): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:event_categories,slug,'.$category->id],
            'color' => ['nullable', 'string', 'max:7'],
            'is_active' => ['boolean'],
        ]);

        try {
            $category->update($validated);

            $this->auditLogService->log(
                $request->user()->id,
                'event_category_updated',
                "Updated event category: {$category->name}",
                $category,
                null,
                $request
            );

            return redirect()->back()->with('success', 'Category updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Delete an event category.
     */
    public function destroyCategory(Request $request, EventCategory $category): \Illuminate\Http\RedirectResponse
    {
        try {
            if ($category->events()->count() > 0) {
                return redirect()->back()->with('error', 'Cannot delete category with existing events.');
            }

            $categoryName = $category->name;
            $category->delete();

            $this->auditLogService->log(
                $request->user()->id,
                'event_category_deleted',
                "Deleted event category: {$categoryName}",
                null,
                null,
                $request
            );

            return redirect()->back()->with('success', 'Category deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}
