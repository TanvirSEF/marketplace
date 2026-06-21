<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\Community\Models\BlogCategory;
use App\Modules\Community\Models\BlogPost;
use App\Modules\Community\Models\BlogTag;
use App\Modules\Core\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class BlogManagementController extends Controller
{
    public function __construct(
        private readonly AuditLogService $auditLogService,
        private readonly FileUploadService $fileUploadService
    ) {}

    /**
     * List all blog posts.
     */
    public function index(Request $request): Response
    {
        $query = BlogPost::with(['category', 'author']);

        // Apply search filter
        if ($request->has('search') && $request->search) {
            $query->search($request->search);
        }

        // Apply status filter
        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        // Apply category filter
        if ($request->has('category') && $request->category) {
            $query->where('category_id', $request->category);
        }

        $posts = $query->orderByDesc('created_at')->paginate(20);
        $categories = BlogCategory::active()->ordered()->get();

        return Inertia::render('admin/blog/index', [
            'posts' => $posts,
            'categories' => $categories,
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? 'all',
                'category' => $request->category ?? 'all',
            ],
        ]);
    }

    /**
     * Show form to create a new blog post.
     */
    public function create(): Response
    {
        $categories = BlogCategory::active()->ordered()->get();
        $tags = BlogTag::all();

        return Inertia::render('admin/blog/create', [
            'categories' => $categories,
            'tags' => $tags,
        ]);
    }

    /**
     * Store a new blog post.
     */
    public function store(Request $request): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:blog_posts,slug'],
            'excerpt' => ['required', 'string', 'max:500'],
            'content' => ['required', 'string'],
            'featured_image' => ['nullable', 'string', 'max:2048'],
            'featured_image_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,gif,webp,svg', 'max:5120'],
            'category_id' => ['required', 'exists:blog_categories,id'],
            'status' => ['required', 'in:draft,published,archived'],
            'is_featured' => ['boolean'],
            'published_at' => ['nullable', 'date'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:500'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['exists:blog_tags,id'],
        ]);

        try {
            $validated['author_id'] = $request->user()->id;

            // Handle featured image file upload
            if ($request->hasFile('featured_image_file') && $request->file('featured_image_file')->isValid()) {
                $validated['featured_image'] = $this->fileUploadService->upload(
                    $request->file('featured_image_file'),
                    'blog/featured-images'
                );
            }

            // Remove the file from validated data as it's not a model attribute
            unset($validated['featured_image_file']);

            if ($validated['status'] === 'published' && empty($validated['published_at'])) {
                $validated['published_at'] = now();
            }

            $post = BlogPost::create($validated);

            if (! empty($validated['tags'])) {
                $post->tags()->sync($validated['tags']);
            }

            $this->auditLogService->log(
                $request->user()->id,
                'blog_post_created',
                "Created blog post: {$post->title}",
                $post,
                null,
                $request
            );

            return redirect()->route('admin.blog.index')->with('success', 'Blog post created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Show form to edit a blog post.
     */
    public function edit(BlogPost $post): Response
    {
        $post->load(['category', 'author', 'tags']);
        $categories = BlogCategory::active()->ordered()->get();
        $tags = BlogTag::all();

        return Inertia::render('admin/blog/edit', [
            'post' => $post,
            'categories' => $categories,
            'tags' => $tags,
        ]);
    }

    /**
     * Update a blog post.
     */
    public function update(Request $request, BlogPost $post): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:blog_posts,slug,'.$post->id],
            'excerpt' => ['required', 'string', 'max:500'],
            'content' => ['required', 'string'],
            'featured_image' => ['nullable', 'string', 'max:2048'],
            'featured_image_file' => ['nullable', 'image', 'mimes:jpeg,jpg,png,gif,webp,svg', 'max:5120'],
            'category_id' => ['required', 'exists:blog_categories,id'],
            'status' => ['required', 'in:draft,published,archived'],
            'is_featured' => ['boolean'],
            'published_at' => ['nullable', 'date'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:500'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['exists:blog_tags,id'],
        ]);

        try {
            // Handle featured image file upload
            if ($request->hasFile('featured_image_file') && $request->file('featured_image_file')->isValid()) {
                $validated['featured_image'] = $this->fileUploadService->upload(
                    $request->file('featured_image_file'),
                    'blog/featured-images'
                );
            }

            // Remove the file from validated data as it's not a model attribute
            unset($validated['featured_image_file']);

            if ($validated['status'] === 'published' && empty($validated['published_at']) && ! $post->published_at) {
                $validated['published_at'] = now();
            }

            $post->update($validated);

            if (isset($validated['tags'])) {
                $post->tags()->sync($validated['tags'] ?? []);
            }

            $this->auditLogService->log(
                $request->user()->id,
                'blog_post_updated',
                "Updated blog post: {$post->title}",
                $post,
                null,
                $request
            );

            return redirect()->route('admin.blog.index')->with('success', 'Blog post updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Delete a blog post.
     */
    public function destroy(Request $request, BlogPost $post): \Illuminate\Http\RedirectResponse
    {
        try {
            $title = $post->title;
            $post->delete();

            $this->auditLogService->log(
                $request->user()->id,
                'blog_post_deleted',
                "Deleted blog post: {$title}",
                null,
                null,
                $request
            );

            return redirect()->back()->with('success', 'Blog post deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Toggle featured status.
     */
    public function toggleFeatured(Request $request, BlogPost $post): \Illuminate\Http\RedirectResponse
    {
        try {
            $post->update(['is_featured' => ! $post->is_featured]);

            $this->auditLogService->log(
                $request->user()->id,
                'blog_post_featured_toggled',
                "Toggled featured status for: {$post->title}",
                $post,
                ['is_featured' => $post->is_featured],
                $request
            );

            $message = $post->is_featured ? 'Post marked as featured.' : 'Post removed from featured.';

            return redirect()->back()->with('success', $message);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * List blog categories.
     */
    public function categories(Request $request): Response
    {
        $categories = BlogCategory::withCount('posts')
            ->ordered()
            ->paginate(20);

        return Inertia::render('admin/blog/categories', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a new blog category.
     */
    public function storeCategory(Request $request): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:blog_categories,slug'],
            'description' => ['nullable', 'string', 'max:1000'],
            'color' => ['nullable', 'string', 'max:7'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        try {
            if (empty($validated['slug'])) {
                $validated['slug'] = Str::slug($validated['name']);
            }

            BlogCategory::create($validated);

            return redirect()->back()->with('success', 'Category created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Update a blog category.
     */
    public function updateCategory(Request $request, BlogCategory $category): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:blog_categories,slug,'.$category->id],
            'description' => ['nullable', 'string', 'max:1000'],
            'color' => ['nullable', 'string', 'max:7'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        try {
            $category->update($validated);

            return redirect()->back()->with('success', 'Category updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Delete a blog category.
     */
    public function destroyCategory(Request $request, BlogCategory $category): \Illuminate\Http\RedirectResponse
    {
        try {
            if ($category->posts()->count() > 0) {
                return redirect()->back()->with('error', 'Cannot delete category with existing posts.');
            }

            $category->delete();

            return redirect()->back()->with('success', 'Category deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}
