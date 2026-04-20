<?php

namespace Tests\Feature;

use App\Filament\Resources\Users\UserResource;
use App\Models\User;
use Filament\Panel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPanelAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_regular_admin_cannot_access_the_filament_panel(): void
    {
        $user = User::factory()->make([
            'role' => 'admin',
            'is_active' => true,
        ]);

        $panel = (new Panel())->id('admin');

        $this->assertFalse($user->canAccessPanel($panel));
    }

    public function test_super_admin_can_access_the_filament_panel(): void
    {
        $user = User::factory()->make([
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        $panel = (new Panel())->id('admin');

        $this->assertTrue($user->canAccessPanel($panel));
    }

    public function test_only_super_admin_can_view_the_filament_users_resource(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'is_active' => true,
        ]);

        $superAdmin = User::factory()->create([
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        $this->actingAs($admin);
        $this->assertFalse(UserResource::canViewAny());

        $this->actingAs($superAdmin);
        $this->assertTrue(UserResource::canViewAny());
    }
}
