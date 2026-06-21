<?php

namespace Database\Seeders;

use App\Modules\Community\Models\MediaCategory;
use Illuminate\Database\Seeder;

class MediaCategorySeeder extends Seeder
{
    /**
     * Seed media categories for organizing uploaded files.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Product Images',
                'slug' => 'product-images',
                'description' => 'Product showcase and gallery images for marketplace listings',
                'color' => '#3b82f6',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'name' => 'Blog Media',
                'slug' => 'blog-media',
                'description' => 'Featured images and content media for blog posts',
                'color' => '#10b981',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'name' => 'Event Media',
                'slug' => 'event-media',
                'description' => 'Images and promotional materials for events',
                'color' => '#8b5cf6',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'name' => 'Success Stories',
                'slug' => 'success-stories',
                'description' => 'Seller photos and success story media',
                'color' => '#f59e0b',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'name' => 'Documentation',
                'slug' => 'documentation',
                'description' => 'User guides, manuals, and technical documentation',
                'color' => '#6366f1',
                'sort_order' => 5,
                'is_active' => true,
            ],
            [
                'name' => 'Marketing',
                'slug' => 'marketing',
                'description' => 'Banners, promotional graphics, and marketing materials',
                'color' => '#ec4899',
                'sort_order' => 6,
                'is_active' => true,
            ],
            [
                'name' => 'User Avatars',
                'slug' => 'user-avatars',
                'description' => 'Profile pictures and avatar images',
                'color' => '#14b8a6',
                'sort_order' => 7,
                'is_active' => true,
            ],
            [
                'name' => 'Brand Assets',
                'slug' => 'brand-assets',
                'description' => 'Logos, brand guidelines, and company assets',
                'color' => '#f97316',
                'sort_order' => 8,
                'is_active' => true,
            ],
            [
                'name' => 'Video Content',
                'slug' => 'video-content',
                'description' => 'Tutorial videos, demos, and promotional video files',
                'color' => '#ef4444',
                'sort_order' => 9,
                'is_active' => true,
            ],
            [
                'name' => 'Downloads',
                'slug' => 'downloads',
                'description' => 'Downloadable files, templates, and resources',
                'color' => '#64748b',
                'sort_order' => 10,
                'is_active' => true,
            ],
        ];

        $count = 0;
        foreach ($categories as $category) {
            $created = MediaCategory::firstOrCreate(
                ['slug' => $category['slug']],
                $category
            );
            if ($created->wasRecentlyCreated) {
                $count++;
            }
        }

        $this->command->info("Seeded {$count} media categories.");
    }
}
