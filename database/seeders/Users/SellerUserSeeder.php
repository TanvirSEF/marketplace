<?php

namespace Database\Seeders\Users;

use App\Modules\User\Models\User;
use App\Modules\Vendor\Models\SellerProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SellerUserSeeder extends Seeder
{
    /**
     * Default seller credentials for testing.
     */
    protected array $defaultSellers = [
        [
            'name' => 'John Seller',
            'email' => 'seller@example.com',
            'password' => 'password',
            'profile' => [
                'display_name' => 'John\'s Digital Shop',
                'company_name' => 'Digital Innovations LLC',
                'country' => 'United States',
                'bio' => 'Professional digital product creator with 5+ years of experience. Specializing in web templates, UI kits, and premium WordPress themes.',
                'website' => 'https://johnsdigitalshop.example.com',
                'status' => 'approved',
            ],
        ],
    ];

    /**
     * Additional seller profiles for different statuses.
     */
    protected array $additionalSellers = [
        [
            'name' => 'Pending Seller',
            'email' => 'pending-seller@devmarketplace.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'Pending Digital Store',
                'company_name' => 'Pending Ventures Inc.',
                'country' => 'Canada',
                'bio' => 'New seller awaiting approval to join the marketplace.',
                'website' => 'https://pendingseller.example.com',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'Rejected Seller',
            'email' => 'rejected-seller@devmarketplace.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'Rejected Store',
                'company_name' => 'Failed Applications Corp.',
                'country' => 'United Kingdom',
                'bio' => 'Seller application was rejected.',
                'website' => null,
                'status' => 'rejected',
                'rejection_reason' => 'Insufficient portfolio quality for marketplace standards.',
            ],
        ],
        [
            'name' => 'Suspended Seller',
            'email' => 'suspended-seller@devmarketplace.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'Suspended Store',
                'company_name' => 'Suspended Operations Ltd.',
                'country' => 'Australia',
                'bio' => 'This seller account has been suspended.',
                'website' => null,
                'status' => 'suspended',
                'notes' => 'Account suspended due to policy violations.',
            ],
        ],
    ];

    /**
     * Dummy pending seller applications for admin review.
     */
    protected array $pendingApplications = [
        [
            'name' => 'Sarah Johnson',
            'email' => 'sarah.johnson@creativestudio.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'Creative Studio Designs',
                'company_name' => 'Creative Studio LLC',
                'country' => 'United States',
                'bio' => 'Professional graphic designer with 8+ years experience creating stunning UI/UX designs, logos, and brand identities.',
                'website' => 'https://creativestudio.design',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'Michael Chen',
            'email' => 'michael.chen@techsolutions.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'TechSolutions Pro',
                'company_name' => 'TechSolutions Inc.',
                'country' => 'Singapore',
                'bio' => 'Full-stack developer specializing in Laravel and React applications. Building scalable web solutions for businesses.',
                'website' => 'https://techsolutions.dev',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'Emma Rodriguez',
            'email' => 'emma.rodriguez@artisanmedia.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'Artisan Media Group',
                'company_name' => 'Artisan Media S.L.',
                'country' => 'Spain',
                'bio' => 'Digital media agency focused on high-quality video templates, motion graphics, and audio production.',
                'website' => 'https://artisanmedia.es',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'David Kim',
            'email' => 'david.kim@mobileapps.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'Mobile Apps Studio',
                'company_name' => 'Kim Mobile Solutions',
                'country' => 'South Korea',
                'bio' => 'Expert mobile app developer creating Flutter and React Native apps. Published 20+ apps on App Store and Play Store.',
                'website' => 'https://mobileapps.studio',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'Lisa Anderson',
            'email' => 'lisa.anderson@wordpressthemes.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'Premium WP Themes',
                'company_name' => 'Anderson Web Solutions',
                'country' => 'Canada',
                'bio' => 'WordPress theme developer with focus on e-commerce and business themes. 5 years of theme development experience.',
                'website' => 'https://premiumwpthemes.co',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'James Wilson',
            'email' => 'james.wilson@3dassets.test',
            'password' => 'password',
            'profile' => [
                'display_name' => '3D Assets Hub',
                'company_name' => 'Wilson 3D Studios',
                'country' => 'United Kingdom',
                'bio' => '3D artist creating game-ready assets, character models, and environments for Unity and Unreal Engine.',
                'website' => 'https://3dassetshub.com',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'Maria Garcia',
            'email' => 'maria.garcia@educationaltools.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'EduTools Pro',
                'company_name' => 'Garcia Educational Solutions',
                'country' => 'Mexico',
                'bio' => 'Creating educational software and learning management tools. Former teacher turned developer.',
                'website' => 'https://edutools.pro',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'Ahmed Hassan',
            'email' => 'ahmed.hassan@saascrm.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'SaaS CRM Solutions',
                'company_name' => 'Hassan Software House',
                'country' => 'United Arab Emirates',
                'bio' => 'Building CRM and business automation tools. 10+ years experience in enterprise software development.',
                'website' => 'https://saascrm.ae',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'Nina Patel',
            'email' => 'nina.patel@ecommercekits.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'E-Commerce Starter Kits',
                'company_name' => 'Patel Digital Commerce',
                'country' => 'India',
                'bio' => 'Specializing in e-commerce templates and plugins for Shopify, WooCommerce, and Magento platforms.',
                'website' => 'https://ecommercekits.in',
                'status' => 'pending',
            ],
        ],
        [
            'name' => 'Robert Taylor',
            'email' => 'robert.taylor@audioproduction.test',
            'password' => 'password',
            'profile' => [
                'display_name' => 'Pro Audio Productions',
                'company_name' => 'Taylor Audio Labs',
                'country' => 'Australia',
                'bio' => 'Professional music producer and sound designer. Creating royalty-free music, sound effects, and audio tools.',
                'website' => 'https://audioproductions.au',
                'status' => 'pending',
            ],
        ],
    ];

    /**
     * Admin user for approval reference.
     */
    protected ?User $adminUser = null;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->adminUser = $this->getAdminUser();

        $this->createDefaultSellers();

        $this->createAdditionalSellers();

        $this->createPendingApplications();

        $this->createRandomSellers(3);

        $this->command->info('✓ Seller users seeded successfully');
    }

    /**
     * Get an admin user for approvals.
     */
    protected function getAdminUser(): ?User
    {
        return User::whereHas('roles', function ($query) {
            $query->where('name', 'admin');
        })->first();
    }

    /**
     * Create the default approved seller users.
     */
    protected function createDefaultSellers(): void
    {
        foreach ($this->defaultSellers as $sellerData) {
            $seller = User::firstOrCreate(
                ['email' => $sellerData['email']],
                [
                    'name' => $sellerData['name'],
                    'password' => Hash::make($sellerData['password']),
                    'email_verified_at' => now(),
                    'status' => 'active',
                    'avatar_url' => $this->generateAvatarUrl($sellerData['name']),
                ]
            );

            $seller->assignRole('seller');

            $this->createSellerProfile($seller, $sellerData['profile']);
        }
    }

    /**
     * Create additional sellers with different profile statuses.
     */
    protected function createAdditionalSellers(): void
    {
        foreach ($this->additionalSellers as $sellerData) {
            $seller = User::firstOrCreate(
                ['email' => $sellerData['email']],
                [
                    'name' => $sellerData['name'],
                    'password' => Hash::make($sellerData['password']),
                    'email_verified_at' => now(),
                    'status' => 'active',
                    'avatar_url' => $this->generateAvatarUrl($sellerData['name']),
                ]
            );

            $seller->assignRole('seller');

            $this->createSellerProfile($seller, $sellerData['profile']);
        }
    }

    /**
     * Create pending seller applications for admin review.
     */
    protected function createPendingApplications(): void
    {
        foreach ($this->pendingApplications as $sellerData) {
            $seller = User::firstOrCreate(
                ['email' => $sellerData['email']],
                [
                    'name' => $sellerData['name'],
                    'password' => Hash::make($sellerData['password']),
                    'email_verified_at' => now(),
                    'status' => 'active',
                    'avatar_url' => $this->generateAvatarUrl($sellerData['name']),
                ]
            );

            $seller->assignRole('seller');

            $this->createSellerProfile($seller, $sellerData['profile']);
        }

        $this->command->info('  ✓ Created ' . count($this->pendingApplications) . ' pending seller applications');
    }

    /**
     * Create random seller users using factories.
     */
    protected function createRandomSellers(int $count): void
    {
        $statuses = ['approved', 'pending', 'rejected', 'suspended'];
        
        for ($i = 0; $i < $count; $i++) {
            $status = $statuses[array_rand($statuses)];
            
            $seller = User::factory()->create([
                'status' => 'active',
            ]);

            $seller->assignRole('seller');

            // Create seller profile based on status
            $profileData = [
                'user_id' => $seller->id,
                'status' => $status,
            ];

            if ($status === 'approved' && $this->adminUser) {
                $profileData['approved_by'] = $this->adminUser->id;
                $profileData['approved_at'] = now();
            } elseif ($status === 'rejected') {
                $profileData['rejection_reason'] = 'Application did not meet marketplace requirements.';
            } elseif ($status === 'suspended') {
                $profileData['notes'] = 'Account suspended due to policy violation.';
            }

            SellerProfile::factory()->create($profileData);
        }
    }

    /**
     * Create a seller profile for a user.
     */
    protected function createSellerProfile(User $seller, array $profileData): SellerProfile
    {
        $profileAttributes = [
            'user_id' => $seller->id,
            'display_name' => $profileData['display_name'],
            'company_name' => $profileData['company_name'] ?? null,
            'country' => $profileData['country'] ?? null,
            'bio' => $profileData['bio'] ?? null,
            'website' => $profileData['website'] ?? null,
            'status' => $profileData['status'] ?? 'pending',
        ];

        // Add status-specific fields
        if ($profileData['status'] === 'approved' && $this->adminUser) {
            $profileAttributes['approved_by'] = $this->adminUser->id;
            $profileAttributes['approved_at'] = now();
        } elseif ($profileData['status'] === 'rejected') {
            $profileAttributes['rejection_reason'] = $profileData['rejection_reason'] ?? null;
        } elseif ($profileData['status'] === 'suspended') {
            $profileAttributes['notes'] = $profileData['notes'] ?? null;
        }

        return SellerProfile::firstOrCreate(
            ['user_id' => $seller->id],
            $profileAttributes
        );
    }

    /**
     * Generate an avatar URL using UI Avatars service.
     */
    protected function generateAvatarUrl(string $name): string
    {
        $encodedName = urlencode($name);
        
        return "https://ui-avatars.com/api/?name={$encodedName}&background=10b981&color=fff";
    }

    /**
     * Get the default seller credentials for display.
     */
    public function getDefaultCredentials(): array
    {
        return $this->defaultSellers;
    }
}
