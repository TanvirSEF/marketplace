<?php

namespace Tests\Feature\Product;

use App\Modules\Product\Models\Category;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SellerProductManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $seller;
    protected Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        Storage::fake('private');

        $this->seller = User::factory()->create();
        SellerProfile::factory()->approved()->create([
            'user_id' => $this->seller->id,
        ]);
        $this->category = Category::factory()->create();
    }

    public function test_seller_can_access_product_list_page(): void
    {
        $response = $this->actingAs($this->seller)
            ->get(route('seller.products.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->component('seller/products/index'));
    }

    public function test_seller_can_access_product_create_page(): void
    {
        $response = $this->actingAs($this->seller)
            ->get(route('seller.products.create'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->component('seller/products/create'));
    }

    public function test_seller_can_create_product_with_valid_data(): void
    {
        $data = [
            'title' => 'Test Product',
            'short_description' => 'A short description of the product',
            'long_description' => 'A detailed description of the product that is much longer and provides more information.',
            'rich_description' => '<p>Rich HTML description</p>',
            'category_id' => $this->category->id,
            'price' => 4999,
            'currency' => 'USD',
            'version' => '1.0.0',
            'tech_stack' => ['Laravel', 'React', 'TypeScript'],
            'demo_url' => 'https://example.com/demo',
        ];

        $response = $this->actingAs($this->seller)
            ->postJson(route('api.seller.products.store'), $data);

        $response->assertCreated();
        $response->assertJson([
            'success' => true,
            'message' => 'Product created successfully and submitted for review',
        ]);

        $this->assertDatabaseHas('products', [
            'title' => 'Test Product',
            'seller_id' => $this->seller->id,
            'status' => 'pending_approval',
        ]);
    }

    public function test_product_creation_requires_authentication(): void
    {
        $data = [
            'title' => 'Test Product',
            'short_description' => 'Description',
            'long_description' => 'Long description',
            'category_id' => $this->category->id,
            'price' => 4999,
            'currency' => 'USD',
            'version' => '1.0.0',
        ];

        $response = $this->postJson(route('api.seller.products.store'), $data);

        $response->assertUnauthorized();
    }

    public function test_product_creation_validates_required_fields(): void
    {
        $response = $this->actingAs($this->seller)
            ->postJson(route('api.seller.products.store'), []);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors([
            'title',
            'short_description',
            'long_description',
            'category_id',
            'price',
            'currency',
            'version',
        ]);
    }

    public function test_seller_can_update_own_product(): void
    {
        $product = Product::factory()->create([
            'seller_id' => $this->seller->id,
            'status' => 'published',
        ]);

        $data = [
            'title' => 'Updated Title',
            'price' => 5999,
        ];

        $response = $this->actingAs($this->seller)
            ->putJson(route('api.seller.products.update', $product->id), $data);

        $response->assertOk();
        $response->assertJson([
            'success' => true,
        ]);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'title' => 'Updated Title',
            'price' => 5999,
            'status' => 'pending_approval', // Should revert to pending
        ]);
    }

    public function test_seller_cannot_update_others_product(): void
    {
        $otherSeller = User::factory()->create();
        $product = Product::factory()->create([
            'seller_id' => $otherSeller->id,
        ]);

        $response = $this->actingAs($this->seller)
            ->putJson(route('api.seller.products.update', $product->id), [
                'title' => 'Hacked Title',
            ]);

        $response->assertForbidden();
    }

    public function test_seller_can_delete_own_product(): void
    {
        $product = Product::factory()->create([
            'seller_id' => $this->seller->id,
        ]);

        $response = $this->actingAs($this->seller)
            ->deleteJson(route('api.seller.products.destroy', $product->id));

        $response->assertOk();
        $this->assertDatabaseMissing('products', [
            'id' => $product->id,
        ]);
    }

    public function test_seller_cannot_delete_others_product(): void
    {
        $otherSeller = User::factory()->create();
        $product = Product::factory()->create([
            'seller_id' => $otherSeller->id,
        ]);

        $response = $this->actingAs($this->seller)
            ->deleteJson(route('api.seller.products.destroy', $product->id));

        $response->assertForbidden();
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
        ]);
    }

    public function test_content_changes_revert_product_to_pending_approval(): void
    {
        $product = Product::factory()->create([
            'seller_id' => $this->seller->id,
            'status' => 'published',
            'title' => 'Original Title',
        ]);

        // Update content fields
        $response = $this->actingAs($this->seller)
            ->putJson(route('api.seller.products.update', $product->id), [
                'title' => 'Changed Title',
            ]);

        $response->assertOk();
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'status' => 'pending_approval',
        ]);
    }

    public function test_non_content_changes_keep_published_status(): void
    {
        $product = Product::factory()->create([
            'seller_id' => $this->seller->id,
            'status' => 'published',
        ]);

        // Update non-content fields
        $response = $this->actingAs($this->seller)
            ->putJson(route('api.seller.products.update', $product->id), [
                'demo_url' => 'https://new-demo.com',
            ]);

        $response->assertOk();
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'status' => 'published', // Should remain published
        ]);
    }

    public function test_seller_can_filter_products_by_status(): void
    {
        Product::factory()->create([
            'seller_id' => $this->seller->id,
            'status' => 'published',
        ]);
        Product::factory()->create([
            'seller_id' => $this->seller->id,
            'status' => 'pending_approval',
        ]);

        $response = $this->actingAs($this->seller)
            ->get(route('seller.products.index', ['status' => 'published']));

        $response->assertOk();
        $response->assertInertia(fn ($page) => 
            $page->component('seller/products/index')
                ->has('products.data', 1)
        );
    }

    public function test_seller_can_search_products(): void
    {
        Product::factory()->create([
            'seller_id' => $this->seller->id,
            'title' => 'Laravel Package',
        ]);
        Product::factory()->create([
            'seller_id' => $this->seller->id,
            'title' => 'React Component',
        ]);

        $response = $this->actingAs($this->seller)
            ->get(route('seller.products.index', ['search' => 'Laravel']));

        $response->assertOk();
        $response->assertInertia(fn ($page) => 
            $page->component('seller/products/index')
                ->has('products.data', 1)
        );
    }
}
