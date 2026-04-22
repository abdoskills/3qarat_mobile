<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\SalesWorkspaceToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminUserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_manageable_users_but_not_super_admins(): void
    {
        $admin = $this->makeAdminUser();
        $sales = User::factory()->create([
            'role' => 'sales',
            'is_active' => true,
        ]);
        $superAdmin = User::factory()->create([
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        $response = $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($admin))
            ->getJson('/api/admin-users');

        $response
            ->assertOk()
            ->assertJsonFragment(['id' => $admin->id, 'email' => $admin->email])
            ->assertJsonFragment(['id' => $sales->id, 'email' => $sales->email])
            ->assertJsonMissing(['id' => $superAdmin->id, 'email' => $superAdmin->email]);
    }

    public function test_admin_can_create_a_sales_user(): void
    {
        $admin = $this->makeAdminUser();

        $response = $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($admin))
            ->postJson('/api/admin-users', [
                'name' => 'New Sales User',
                'email' => 'new.sales@example.com',
                'phone' => '+201333333333',
                'password' => 'password',
                'role' => 'sales',
                'is_active' => true,
            ]);

        $response
            ->assertCreated()
            ->assertJsonPath('user.email', 'new.sales@example.com')
            ->assertJsonPath('user.role', 'sales');

        $this->assertDatabaseHas('users', [
            'email' => 'new.sales@example.com',
            'role' => 'sales',
            'is_active' => true,
        ]);
    }

    public function test_admin_can_promote_a_user_to_sales_or_admin(): void
    {
        $admin = $this->makeAdminUser();
        $user = User::factory()->create([
            'role' => 'sales',
            'is_active' => true,
            'phone' => '+201444444444',
        ]);

        $response = $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($admin))
            ->patchJson("/api/admin-users/{$user->id}", [
                'name' => 'Updated User',
                'email' => $user->email,
                'phone' => '+201555555555',
                'role' => 'admin',
                'is_active' => true,
            ]);

        $response
            ->assertOk()
            ->assertJsonPath('user.name', 'Updated User')
            ->assertJsonPath('user.role', 'admin')
            ->assertJsonPath('user.phone', '+201555555555');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Updated User',
            'role' => 'admin',
            'phone' => '+201555555555',
        ]);
    }

    public function test_sales_user_cannot_manage_admin_users(): void
    {
        $sales = User::factory()->create([
            'role' => 'sales',
            'is_active' => true,
        ]);

        $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->getJson('/api/admin-users')
            ->assertForbidden();
    }

    protected function makeAdminUser(): User
    {
        return User::factory()->create([
            'role' => 'admin',
            'is_active' => true,
        ]);
    }

    protected function issueTokenFor(User $user): string
    {
        return SalesWorkspaceToken::issue($user);
    }
}
