<?php

namespace Tests\Unit\Services;

use App\Modules\Vendor\Contracts\VendorRepositoryInterface;
use App\Modules\Vendor\Models\SellerProfile;
use App\Modules\Vendor\Services\VendorService;
use App\Modules\User\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery;
use Tests\TestCase;

class VendorServiceTest extends TestCase
{
    use RefreshDatabase;

    private VendorService $vendorService;
    private $mockRepository;

    protected function setUp(): void
    {
        parent::setUp();
        $this->mockRepository = Mockery::mock(VendorRepositoryInterface::class);
        $this->vendorService = new VendorService($this->mockRepository);
    }

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    /** @test */
    public function it_checks_if_user_has_seller_profile(): void
    {
        // Arrange
        $userId = 1;
        $profile = SellerProfile::factory()->make(['user_id' => $userId]);
        
        $this->mockRepository
            ->shouldReceive('findByUserId')
            ->with($userId)
            ->once()
            ->andReturn($profile);

        // Act
        $result = $this->vendorService->hasSellerProfile($userId);

        // Assert
        $this->assertTrue($result);
    }

    /** @test */
    public function it_checks_if_user_is_approved_seller(): void
    {
        // Arrange
        $userId = 1;
        $profile = SellerProfile::factory()->make([
            'user_id' => $userId,
            'status' => 'approved',
        ]);
        
        $this->mockRepository
            ->shouldReceive('findByUserId')
            ->with($userId)
            ->once()
            ->andReturn($profile);

        // Act
        $result = $this->vendorService->isApprovedSeller($userId);

        // Assert
        $this->assertTrue($result);
    }

    /** @test */
    public function it_returns_false_if_user_is_not_approved(): void
    {
        // Arrange
        $userId = 1;
        $profile = SellerProfile::factory()->make([
            'user_id' => $userId,
            'status' => 'pending',
        ]);
        
        $this->mockRepository
            ->shouldReceive('findByUserId')
            ->with($userId)
            ->once()
            ->andReturn($profile);

        // Act
        $result = $this->vendorService->isApprovedSeller($userId);

        // Assert
        $this->assertFalse($result);
    }

    /** @test */
    public function it_submits_seller_application(): void
    {
        // Arrange
        $user = User::factory()->make(['id' => 1, 'name' => 'Test User']);
        $applicationData = [
            'display_name' => 'Test Store',
            'company_name' => 'Test Company',
            'country' => 'United States',
            'bio' => 'Test bio',
            'website' => 'https://test.com',
        ];

        $this->mockRepository
            ->shouldReceive('findByUserId')
            ->with($user->id)
            ->once()
            ->andReturn(null);

        $expectedProfile = SellerProfile::factory()->make([
            'user_id' => $user->id,
            'display_name' => 'Test Store',
            'status' => 'pending',
        ]);

        $this->mockRepository
            ->shouldReceive('create')
            ->once()
            ->andReturn($expectedProfile);

        // Act
        $profile = $this->vendorService->submitApplication($user, $applicationData);

        // Assert
        $this->assertInstanceOf(SellerProfile::class, $profile);
    }

    /** @test */
    public function it_throws_exception_when_user_already_has_application(): void
    {
        // Arrange
        $user = User::factory()->make(['id' => 1]);
        $existingProfile = SellerProfile::factory()->make(['user_id' => $user->id]);
        
        $this->mockRepository
            ->shouldReceive('findByUserId')
            ->with($user->id)
            ->once()
            ->andReturn($existingProfile);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('You have already submitted a seller application.');
        $this->vendorService->submitApplication($user, []);
    }

    /** @test */
    public function it_approves_pending_application(): void
    {
        // Arrange
        $profile = SellerProfile::factory()->make(['status' => 'pending']);
        $admin = User::factory()->make(['id' => 10]);

        $this->mockRepository
            ->shouldReceive('approve')
            ->with($profile, $admin->id)
            ->once()
            ->andReturn(true);

        // Act
        $result = $this->vendorService->approveApplication($profile, $admin);

        // Assert
        $this->assertTrue($result);
    }

    /** @test */
    public function it_throws_exception_when_approving_non_pending_application(): void
    {
        // Arrange
        $profile = SellerProfile::factory()->make(['status' => 'approved']);
        $admin = User::factory()->make(['id' => 10]);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Only pending or suspended applications can be approved.');
        $this->vendorService->approveApplication($profile, $admin);
    }

    /** @test */
    public function it_rejects_pending_application(): void
    {
        // Arrange
        $profile = SellerProfile::factory()->make(['status' => 'pending']);
        $reason = 'Incomplete information';

        $this->mockRepository
            ->shouldReceive('reject')
            ->with($profile, $reason)
            ->once()
            ->andReturn(true);

        // Act
        $result = $this->vendorService->rejectApplication($profile, $reason);

        // Assert
        $this->assertTrue($result);
    }

    /** @test */
    public function it_throws_exception_when_rejecting_non_pending_application(): void
    {
        // Arrange
        $profile = SellerProfile::factory()->make(['status' => 'rejected']);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Only pending applications can be rejected.');
        $this->vendorService->rejectApplication($profile, 'Test reason');
    }

    /** @test */
    public function it_suspends_approved_seller(): void
    {
        // Arrange
        $profile = SellerProfile::factory()->make(['status' => 'approved']);
        $reason = 'Violation of terms';

        $this->mockRepository
            ->shouldReceive('suspend')
            ->with($profile, $reason)
            ->once()
            ->andReturn(true);

        // Act
        $result = $this->vendorService->suspendSeller($profile, $reason);

        // Assert
        $this->assertTrue($result);
    }

    /** @test */
    public function it_throws_exception_when_suspending_non_approved_seller(): void
    {
        // Arrange
        $profile = SellerProfile::factory()->make(['status' => 'pending']);

        // Act & Assert
        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('Only approved sellers can be suspended.');
        $this->vendorService->suspendSeller($profile, 'Test reason');
    }

    /** @test */
    public function it_updates_seller_profile_with_allowed_fields_only(): void
    {
        // Arrange
        $profile = SellerProfile::factory()->make();
        $updateData = [
            'display_name' => 'Updated Name',
            'bio' => 'Updated bio',
            'status' => 'approved', // Should be filtered out
            'user_id' => 999, // Should be filtered out
        ];

        $this->mockRepository
            ->shouldReceive('update')
            ->with($profile, Mockery::on(function ($data) {
                return $data['display_name'] === 'Updated Name' 
                    && $data['bio'] === 'Updated bio'
                    && !isset($data['status'])
                    && !isset($data['user_id']);
            }))
            ->once()
            ->andReturn(true);

        // Act
        $result = $this->vendorService->updateProfile($profile, $updateData);

        // Assert
        $this->assertTrue($result);
    }

    /** @test */
    public function it_retrieves_seller_statistics(): void
    {
        // Arrange
        $expectedStats = [
            'total' => 50,
            'pending' => 10,
            'approved' => 35,
            'rejected' => 3,
            'suspended' => 2,
        ];

        $this->mockRepository
            ->shouldReceive('getStatistics')
            ->once()
            ->andReturn($expectedStats);

        // Act
        $stats = $this->vendorService->getStatistics();

        // Assert
        $this->assertEquals($expectedStats, $stats);
    }
}
