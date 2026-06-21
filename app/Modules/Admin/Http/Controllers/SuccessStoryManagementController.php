<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\Community\Models\SuccessStory;
use App\Modules\Core\Services\FileUploadService;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SuccessStoryManagementController extends Controller
{
    public function __construct(
        private readonly AuditLogService $auditLogService,
        private readonly FileUploadService $fileUploadService
    ) {}

    /**
     * List all success stories.
     */
    public function index(Request $request): Response
    {
        $query = SuccessStory::with(['seller', 'seller.user', 'approver']);

        // Apply search filter
        if ($request->has('search') && $request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', '%'.$request->search.'%')
                    ->orWhere('seller_name', 'like', '%'.$request->search.'%')
                    ->orWhere('story_content', 'like', '%'.$request->search.'%');
            });
        }

        // Apply status filter
        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        // Apply featured filter
        if ($request->has('featured') && $request->featured === 'true') {
            $query->where('is_featured', true);
        }

        $stories = $query->orderByDesc('created_at')->paginate(20);

        return Inertia::render('admin/success-stories/index', [
            'stories' => $stories,
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? 'all',
                'featured' => $request->featured ?? 'all',
            ],
        ]);
    }

    /**
     * Show form to create a new success story.
     */
    public function create(): Response
    {
        $sellers = SellerProfile::with('user')
            ->where('status', 'approved')
            ->get();

        return Inertia::render('admin/success-stories/create', [
            'sellers' => $sellers,
        ]);
    }

    /**
     * Store a new success story.
     */
    public function store(Request $request): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'seller_id' => ['required', 'exists:seller_profiles,id'],
            'title' => ['required', 'string', 'max:255'],
            'story_content' => ['required', 'string'],
            'earnings_amount' => ['nullable', 'numeric', 'min:0'],
            'earnings_period' => ['nullable', 'string', 'max:100'],
            'products_sold' => ['nullable', 'integer', 'min:0'],
            'seller_avatar' => ['nullable', 'string', 'max:2048'],
            'seller_avatar_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,gif,webp,svg', 'max:5120'],
            'status' => ['required', 'in:pending,approved,rejected,featured'],
            'is_featured' => ['boolean'],
            'location' => ['nullable', 'string', 'max:255'],
            'role' => ['nullable', 'string', 'max:255'],
            'time_to_success' => ['nullable', 'string', 'max:255'],
            'products_count' => ['nullable', 'integer', 'min:0'],
            'total_sales' => ['nullable', 'integer', 'min:0'],
            'quote' => ['nullable', 'string', 'max:1000'],
        ]);

        try {
            $seller = SellerProfile::with('user')->findOrFail($validated['seller_id']);

            $validated['seller_name'] = $seller->display_name ?? $seller->user->name;
            $validated['seller_company'] = $seller->company_name;

            // Handle seller avatar file upload
            if ($request->hasFile('seller_avatar_file') && $request->file('seller_avatar_file')->isValid()) {
                $validated['seller_avatar'] = $this->fileUploadService->upload(
                    $request->file('seller_avatar_file'),
                    'success-stories/seller-avatars'
                );
            }

            // Remove the file from validated data as it's not a model attribute
            unset($validated['seller_avatar_file']);

            if ($validated['status'] === 'approved' || $validated['status'] === 'featured') {
                $validated['approved_by'] = $request->user()->id;
                $validated['approved_at'] = now();
            }

            $story = SuccessStory::create($validated);

            $this->auditLogService->log(
                $request->user()->id,
                'success_story_created',
                "Created success story: {$story->title}",
                $story,
                null,
                $request
            );

            return redirect()->route('admin.success-stories.index')
                ->with('success', 'Success story created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', $e->getMessage())
                ->withInput();
        }
    }

    /**
     * Show form to edit a success story.
     */
    public function edit(SuccessStory $story): Response
    {
        $story->load(['seller', 'seller.user', 'approver']);
        $sellers = SellerProfile::with('user')
            ->where('status', 'approved')
            ->get();

        return Inertia::render('admin/success-stories/edit', [
            'story' => $story,
            'sellers' => $sellers,
        ]);
    }

    /**
     * Update a success story.
     */
    public function update(Request $request, SuccessStory $story): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'seller_id' => ['required', 'exists:seller_profiles,id'],
            'title' => ['required', 'string', 'max:255'],
            'story_content' => ['required', 'string'],
            'earnings_amount' => ['nullable', 'numeric', 'min:0'],
            'earnings_period' => ['nullable', 'string', 'max:100'],
            'products_sold' => ['nullable', 'integer', 'min:0'],
            'seller_avatar' => ['nullable', 'string', 'max:2048'],
            'seller_avatar_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,gif,webp,svg', 'max:5120'],
            'status' => ['required', 'in:pending,approved,rejected,featured'],
            'is_featured' => ['boolean'],
            'location' => ['nullable', 'string', 'max:255'],
            'role' => ['nullable', 'string', 'max:255'],
            'time_to_success' => ['nullable', 'string', 'max:255'],
            'products_count' => ['nullable', 'integer', 'min:0'],
            'total_sales' => ['nullable', 'integer', 'min:0'],
            'quote' => ['nullable', 'string', 'max:1000'],
        ]);

        try {
            $seller = SellerProfile::with('user')->findOrFail($validated['seller_id']);

            $validated['seller_name'] = $seller->display_name ?? $seller->user->name;
            $validated['seller_company'] = $seller->company_name;

            // Handle seller avatar file upload
            if ($request->hasFile('seller_avatar_file') && $request->file('seller_avatar_file')->isValid()) {
                $validated['seller_avatar'] = $this->fileUploadService->upload(
                    $request->file('seller_avatar_file'),
                    'success-stories/seller-avatars'
                );
            }

            // Remove the file from validated data as it's not a model attribute
            unset($validated['seller_avatar_file']);

            // Handle approval status changes
            $oldStatus = $story->status;
            $newStatus = $validated['status'];

            if (($newStatus === 'approved' || $newStatus === 'featured') && $oldStatus !== 'approved' && $oldStatus !== 'featured') {
                $validated['approved_by'] = $request->user()->id;
                $validated['approved_at'] = now();
                $validated['rejection_reason'] = null;
            }

            if ($newStatus === 'rejected') {
                $validated['approved_by'] = null;
                $validated['approved_at'] = null;
            }

            $story->update($validated);

            $this->auditLogService->log(
                $request->user()->id,
                'success_story_updated',
                "Updated success story: {$story->title}",
                $story,
                null,
                $request
            );

            return redirect()->route('admin.success-stories.index')
                ->with('success', 'Success story updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', $e->getMessage())
                ->withInput();
        }
    }

    /**
     * Delete a success story.
     */
    public function destroy(Request $request, SuccessStory $story): \Illuminate\Http\RedirectResponse
    {
        try {
            $title = $story->title;
            $story->delete();

            $this->auditLogService->log(
                $request->user()->id,
                'success_story_deleted',
                "Deleted success story: {$title}",
                null,
                null,
                $request
            );

            return redirect()->back()
                ->with('success', 'Success story deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', $e->getMessage());
        }
    }

    /**
     * Approve a success story.
     */
    public function approve(Request $request, SuccessStory $story): \Illuminate\Http\RedirectResponse
    {
        try {
            if (! $story->isPending()) {
                return redirect()->back()
                    ->with('error', 'Story is not in pending status.');
            }

            $story->update([
                'status' => 'approved',
                'approved_by' => $request->user()->id,
                'approved_at' => now(),
                'rejection_reason' => null,
            ]);

            $this->auditLogService->log(
                $request->user()->id,
                'success_story_approved',
                "Approved success story: {$story->title}",
                $story,
                null,
                $request
            );

            return redirect()->back()
                ->with('success', 'Success story approved.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', $e->getMessage());
        }
    }

    /**
     * Reject a success story.
     */
    public function reject(Request $request, SuccessStory $story): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:10', 'max:1000'],
        ]);

        try {
            if (! $story->isPending()) {
                return redirect()->back()
                    ->with('error', 'Story is not in pending status.');
            }

            $story->update([
                'status' => 'rejected',
                'rejection_reason' => $validated['reason'],
                'approved_by' => null,
                'approved_at' => null,
            ]);

            $this->auditLogService->log(
                $request->user()->id,
                'success_story_rejected',
                "Rejected success story: {$story->title}",
                $story,
                ['rejection_reason' => $validated['reason']],
                $request
            );

            return redirect()->back()
                ->with('success', 'Success story rejected.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', $e->getMessage());
        }
    }

    /**
     * Toggle featured status.
     */
    public function toggleFeatured(Request $request, SuccessStory $story): \Illuminate\Http\RedirectResponse
    {
        try {
            $story->update(['is_featured' => ! $story->is_featured]);

            $this->auditLogService->log(
                $request->user()->id,
                'success_story_featured_toggled',
                "Toggled featured status for: {$story->title}",
                $story,
                ['is_featured' => $story->is_featured],
                $request
            );

            $message = $story->is_featured ? 'Story marked as featured.' : 'Story removed from featured.';

            return redirect()->back()->with('success', $message);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}
