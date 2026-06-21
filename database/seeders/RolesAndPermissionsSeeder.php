<?php

namespace Database\Seeders;

use App\Modules\User\Models\Permission;
use App\Modules\User\Models\Role;
use Illuminate\Database\Seeder;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Define permissions by group
        $permissions = [
            // Product permissions
            ['name' => 'products.view', 'display_name' => 'View Products', 'group' => 'products', 'description' => 'View all products'],
            ['name' => 'products.create', 'display_name' => 'Create Product', 'group' => 'products', 'description' => 'Create new products'],
            ['name' => 'products.update', 'display_name' => 'Update Product', 'group' => 'products', 'description' => 'Update own products'],
            ['name' => 'products.delete', 'display_name' => 'Delete Product', 'group' => 'products', 'description' => 'Delete own products'],
            ['name' => 'products.approve', 'display_name' => 'Approve Products', 'group' => 'products', 'description' => 'Approve product listings (admin)'],
            
            // Order permissions
            ['name' => 'orders.view', 'display_name' => 'View Orders', 'group' => 'orders', 'description' => 'View own orders'],
            ['name' => 'orders.create', 'display_name' => 'Create Order', 'group' => 'orders', 'description' => 'Create new orders'],
            ['name' => 'orders.manage-all', 'display_name' => 'Manage All Orders', 'group' => 'orders', 'description' => 'Manage all orders (admin)'],
            
            // Review permissions
            ['name' => 'reviews.create', 'display_name' => 'Create Review', 'group' => 'reviews', 'description' => 'Create reviews for purchased products'],
            ['name' => 'reviews.update', 'display_name' => 'Update Review', 'group' => 'reviews', 'description' => 'Update own reviews'],
            ['name' => 'reviews.delete', 'display_name' => 'Delete Review', 'group' => 'reviews', 'description' => 'Delete own reviews'],
            ['name' => 'reviews.moderate', 'display_name' => 'Moderate Reviews', 'group' => 'reviews', 'description' => 'Moderate all reviews (admin)'],
            
            // User permissions
            ['name' => 'users.view', 'display_name' => 'View Users', 'group' => 'users', 'description' => 'View all users (admin)'],
            ['name' => 'users.update', 'display_name' => 'Update User', 'group' => 'users', 'description' => 'Update user profiles (admin)'],
            ['name' => 'users.delete', 'display_name' => 'Delete User', 'group' => 'users', 'description' => 'Delete users (admin)'],
            ['name' => 'users.manage-roles', 'display_name' => 'Manage Roles', 'group' => 'users', 'description' => 'Assign/remove roles (admin)'],
            
            // Seller permissions
            ['name' => 'sellers.apply', 'display_name' => 'Apply as Seller', 'group' => 'sellers', 'description' => 'Apply to become a seller'],
            ['name' => 'sellers.manage', 'display_name' => 'Manage Sellers', 'group' => 'sellers', 'description' => 'Approve/reject seller applications (admin)'],
            ['name' => 'sellers.view-dashboard', 'display_name' => 'View Seller Dashboard', 'group' => 'sellers', 'description' => 'Access seller dashboard'],
            
            // Downloads permissions
            ['name' => 'downloads.access', 'display_name' => 'Access Downloads', 'group' => 'downloads', 'description' => 'Download purchased products'],
            
            // Admin permissions
            ['name' => 'admin.access', 'display_name' => 'Access Admin Panel', 'group' => 'admin', 'description' => 'Access admin dashboard'],
            ['name' => 'admin.analytics', 'display_name' => 'View Analytics', 'group' => 'admin', 'description' => 'View marketplace analytics'],
        ];

        // Create permissions
        foreach ($permissions as $permission) {
            Permission::firstOrCreate(
                ['name' => $permission['name']],
                $permission
            );
        }

        // Define roles
        $roles = [
            [
                'name' => 'buyer',
                'display_name' => 'Buyer',
                'description' => 'Customer who can purchase and download products',
                'permissions' => [
                    'products.view',
                    'orders.view',
                    'orders.create',
                    'reviews.create',
                    'reviews.update',
                    'reviews.delete',
                    'downloads.access',
                    'sellers.apply',
                ],
            ],
            [
                'name' => 'seller',
                'display_name' => 'Seller',
                'description' => 'Vendor who can list and sell products',
                'permissions' => [
                    'products.view',
                    'products.create',
                    'products.update',
                    'products.delete',
                    'orders.view',
                    'sellers.view-dashboard',
                ],
            ],
            [
                'name' => 'admin',
                'display_name' => 'Administrator',
                'description' => 'Full access to manage the marketplace',
                'permissions' => [
                    'products.view',
                    'products.create',
                    'products.update',
                    'products.delete',
                    'products.approve',
                    'orders.view',
                    'orders.manage-all',
                    'reviews.moderate',
                    'users.view',
                    'users.update',
                    'users.delete',
                    'users.manage-roles',
                    'sellers.manage',
                    'admin.access',
                    'admin.analytics',
                ],
            ],
        ];

        // Create roles and attach permissions
        foreach ($roles as $roleData) {
            $role = Role::firstOrCreate(
                ['name' => $roleData['name']],
                [
                    'display_name' => $roleData['display_name'],
                    'description' => $roleData['description'],
                ]
            );

            // Attach permissions
            $permissionModels = Permission::whereIn('name', $roleData['permissions'])->get();
            $role->permissions()->sync($permissionModels);
        }

        $this->command->info('Roles and permissions seeded successfully!');
    }
}
