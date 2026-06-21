<?php

namespace Tests\Feature\Admin;

use App\Modules\Product\Models\Category;
use App\Modules\Product\Models\Product;
use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerProfile;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApprovalTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed roles and permissions
        $this->seed(RolesAndPermissionsSeeder::class);

        // Create admin user
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $this->actingAs($admin);
    }

    /** @test */
    public function can_view_all_products_list(): void
    {
        // Arrange
        Product::factory()->published()->count(10)->create();

        // Act
        $response = $this->get('/admin/products');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('products')
            ->has('products.data', 10)
        );
    }

    /** @test */
    public function can_view_pending_products(): void
    {
        // Arrange
        Product::factory()->count(5)->create(['status' => 'pending_approval']);
        Product::factory()->count(8)->create(['status' => 'published']);

        // Act
        $response = $this->get('/admin/products/pending');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('products')
            ->has('products.data', 5)
        );
    }

    /** @test */
    public function can_approve_pending_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
        ]);

        // Act
        $response = $this->patch("/api/admin/products/{$product->id}/approve");

        // Assert
        $response->assertRedirect();
        $response->assertSessionHas('success', 'Product approved successfully.');

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'status' => 'published',
        ]);
    }

    /** @test */
    public function approval_sets_approved_by_and_approved_at(): void
    {
        // Arrange
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
        ]);

        // Act
        $this->actingAs($admin)->patchJson("/api/admin/products/{$product->id}/approve");

        // Assert
        $product->refresh();
        $this->assertEquals($admin->id, $product->approved_by);
        $this->assertNotNull($product->approved_at);
    }

    /** @test */
    public function can_approve_product_as_featured(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
            'is_featured' => false,
        ]);

        // Act
        $response = $this->patch("/api/admin/products/{$product->id}/approve", [
            'is_featured' => true,
        ]);

        // Assert
        $response->assertRedirect();
        $product->refresh();
        $this->assertTrue($product->is_featured);
    }

    /** @test */
    public function can_reject_pending_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
        ]);

        // Act
        $response = $this->patch("/api/admin/products/{$product->id}/reject", [
            'reason' => 'Product does not meet quality standards.',
        ]);

        // Assert
        $response->assertRedirect();
        $response->assertSessionHas('success', 'Product rejected successfully.');

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'status' => 'rejected',
            'rejection_reason' => 'Product does not meet quality standards.',
        ]);
    }

    /** @test */
    public function rejection_sets_rejected_by_and_rejected_at(): void
    {
        // Arrange
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
        ]);

        // Act
        $this->actingAs($admin)->patchJson("/api/admin/products/{$product->id}/reject", [
            'reason' => 'Test rejection reason.',
        ]);

        // Assert
        $product->refresh();
        $this->assertEquals($admin->id, $product->rejected_by);
        $this->assertNotNull($product->rejected_at);
    }

    /** @test */
    public function rejection_requires_reason(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
        ]);

        // Act
        $response = $this->patchJson("/api/admin/products/{$product->id}/reject", []);

        // Assert
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['reason']);
    }

    /** @test */
    public function cannot_approve_non_pending_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'published',
        ]);

        // Act
        $response = $this->patch("/api/admin/products/{$product->id}/approve");

        // Assert
        $response->assertRedirect();
        $response->assertSessionHas('error', 'Product is not in pending approval status.');
    }

    /** @test */
    public function cannot_reject_non_pending_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'published',
        ]);

        // Act
        $response = $this->patch("/api/admin/products/{$product->id}/reject", [
            'reason' => 'Test reason.',
        ]);

        // Assert
        $response->assertRedirect();
        $response->assertSessionHas('error', 'Product is not in pending approval status.');
    }

    /** @test */
    public function product_approval_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
        ]);

        // Act
        $response = $this->actingAs($user)->patchJson("/api/admin/products/{$product->id}/approve");

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function product_rejection_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
        ]);

        // Act
        $response = $this->actingAs($user)->patchJson("/api/admin/products/{$product->id}/reject", [
            'reason' => 'Test rejection reason.',
        ]);

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function viewing_products_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->get('/admin/products');

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function viewing_pending_products_requires_admin_role(): void
    {
        // Arrange
        $user = User::factory()->create();

        // Act
        $response = $this->actingAs($user)->get('/admin/products/pending');

        // Assert
        $response->assertStatus(403);
    }

    /** @test */
    public function products_list_includes_seller_and_category_data(): void
    {
        // Arrange
        $seller = User::factory()->create(['name' => 'Test Seller']);
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $category = Category::factory()->create(['name' => 'Plugins']);
        $product = Product::factory()->published()->create([
            'seller_id' => $seller->id,
            'category_id' => $category->id,
            'title' => 'Test Product',
        ]);

        // Act
        $response = $this->get('/admin/products');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('products')
            ->where('products.data.0.title', 'Test Product')
            ->where('products.data.0.seller.name', 'Test Seller')
            ->where('products.data.0.category.name', 'Plugins')
        );
    }

    /** @test */
    public function pending_products_list_shows_only_pending(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        Product::factory()->count(3)->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
        ]);
        Product::factory()->count(5)->create([
            'seller_id' => $seller->id,
            'status' => 'published',
        ]);
        Product::factory()->count(2)->create([
            'seller_id' => $seller->id,
            'status' => 'rejected',
        ]);

        // Act
        $response = $this->get('/admin/products/pending');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('products')
            ->has('products.data', 3)
        );
    }

    /** @test */
    public function rejected_product_can_be_resubmitted(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'rejected',
        ]);

        // Act
        $product->update(['status' => 'pending_approval']);
        $response = $this->patch("/api/admin/products/{$product->id}/approve");

        // Assert
        $response->assertRedirect();
        $product->refresh();
        $this->assertEquals('published', $product->status);
    }

    /** @test */
    public function products_are_ordered_by_created_at_desc(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        $product1 = Product::factory()->published()->create([
            'seller_id' => $seller->id,
            'title' => 'Oldest Product',
            'created_at' => now()->subDays(5),
        ]);
        $product2 = Product::factory()->published()->create([
            'seller_id' => $seller->id,
            'title' => 'Newest Product',
            'created_at' => now()->subDays(1),
        ]);
        $product3 = Product::factory()->published()->create([
            'seller_id' => $seller->id,
            'title' => 'Middle Product',
            'created_at' => now()->subDays(3),
        ]);

        // Act
        $response = $this->get('/admin/products');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('products.data.0.title', 'Newest Product')
            ->where('products.data.1.title', 'Middle Product')
            ->where('products.data.2.title', 'Oldest Product')
        );
    }

    /** @test */
    public function pending_products_are_ordered_by_created_at_desc(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);

        $product1 = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
            'title' => 'Oldest Pending',
            'created_at' => now()->subDays(5),
        ]);
        $product2 = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
            'title' => 'Newest Pending',
            'created_at' => now()->subDays(1),
        ]);

        // Act
        $response = $this->get('/admin/products/pending');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('products.data.0.title', 'Newest Pending')
            ->where('products.data.1.title', 'Oldest Pending')
        );
    }

    /** @test */
    public function approval_clears_previous_rejection_data(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'rejected',
            'rejection_reason' => 'Old rejection reason',
            'rejected_by' => 1,
            'rejected_at' => now()->subDays(1),
        ]);

        // Resubmit for approval
        $product->update(['status' => 'pending_approval']);

        // Act
        $this->patchJson("/api/admin/products/{$product->id}/approve");

        // Assert
        $product->refresh();
        $this->assertEquals('published', $product->status);
        $this->assertNull($product->rejection_reason);
        $this->assertNull($product->rejected_by);
        $this->assertNull($product->rejected_at);
    }

    /** @test */
    public function can_suspend_published_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->published()->create([
            'seller_id' => $seller->id,
        ]);

        // Act
        $response = $this->patchJson("/api/admin/products/{$product->id}/suspend", [
            'reason' => 'Violation of marketplace terms and conditions.',
        ]);

        // Assert
        $response->assertRedirect();
        $product->refresh();
        $this->assertEquals('disabled', $product->status);
        $this->assertEquals('Violation of marketplace terms and conditions.', $product->suspension_reason);
        $this->assertNotNull($product->suspended_at);
        $this->assertNotNull($product->suspended_by);
    }

    /** @test */
    public function cannot_suspend_non_published_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'disabled',
        ]);

        // Act
        $response = $this->patchJson("/api/admin/products/{$product->id}/suspend", [
            'reason' => 'Test suspension reason.',
        ]);

        // Assert
        $response->assertRedirect();
        $response->assertSessionHas('error', 'Only published products can be suspended.');
        $product->refresh();
        $this->assertEquals('disabled', $product->status);
    }

    /** @test */
    public function suspend_requires_reason(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->published()->create([
            'seller_id' => $seller->id,
        ]);

        // Act
        $response = $this->patchJson("/api/admin/products/{$product->id}/suspend", [
            'reason' => '',
        ]);

        // Assert
        $response->assertStatus(422);
        $product->refresh();
        $this->assertEquals('published', $product->status);
    }

    /** @test */
    public function can_reactivate_suspended_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'disabled',
            'suspension_reason' => 'Violation of terms',
            'suspended_by' => 1,
            'suspended_at' => now(),
        ]);

        // Act
        $response = $this->patchJson("/api/admin/products/{$product->id}/reactivate");

        // Assert
        $response->assertRedirect();
        $product->refresh();
        $this->assertEquals('published', $product->status);
        $this->assertNull($product->suspension_reason);
        $this->assertNull($product->suspended_by);
        $this->assertNull($product->suspended_at);
    }

    /** @test */
    public function cannot_reactivate_non_suspended_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->published()->create([
            'seller_id' => $seller->id,
        ]);

        // Act
        $response = $this->patchJson("/api/admin/products/{$product->id}/reactivate");

        // Assert
        $response->assertRedirect();
        $response->assertSessionHas('error', 'Only suspended products can be reactivated.');
        $product->refresh();
        $this->assertEquals('published', $product->status);
    }

    /** @test */
    public function can_delete_suspended_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'disabled',
            'suspension_reason' => 'Violation of terms',
            'suspended_by' => 1,
            'suspended_at' => now(),
        ]);

        // Act
        $response = $this->deleteJson("/api/admin/products/{$product->id}");

        // Assert
        $response->assertRedirect();
        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    /** @test */
    public function cannot_delete_non_suspended_product(): void
    {
        // Arrange
        $seller = User::factory()->create();
        SellerProfile::factory()->approved()->create(['user_id' => $seller->id]);
        $product = Product::factory()->published()->create([
            'seller_id' => $seller->id,
        ]);

        // Act
        $response = $this->deleteJson("/api/admin/products/{$product->id}");

        // Assert
        $response->assertRedirect();
        $response->assertSessionHas('error', 'Only suspended products can be deleted.');
        $this->assertDatabaseHas('products', ['id' => $product->id]);
    }

    /** @test */
    public function products_list_includes_disabled_products(): void
    {
        // Arrange
        Product::factory()->published()->count(5)->create();
        Product::factory()->create([
            'status' => 'disabled',
            'suspension_reason' => 'Test suspension',
            'suspended_by' => 1,
            'suspended_at' => now(),
        ]);

        // Act
        $response = $this->get('/admin/products');

        // Assert
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('products')
            ->has('products.data', 6)
        );
    }
}
