<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminStoreUserRequest;
use App\Http\Requests\AdminUpdateUserRequest;
use App\Models\User;
use App\Support\SalesWorkspaceToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminUserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $actor = $this->authorizeAdmin($request);

        $query = User::query()
            ->select(['id', 'name', 'email', 'phone', 'role', 'is_active', 'created_at'])
            ->latest();

        if (! $actor->isSuperAdmin()) {
            $query->where('role', '!=', 'super_admin');
        }

        $users = $query
            ->get()
            ->map(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role,
                'is_active' => (bool) $user->is_active,
                'created_at' => $user->created_at?->toISOString(),
            ])
            ->all();

        return response()->json([
            'users' => $users,
        ]);
    }

    public function store(AdminStoreUserRequest $request): JsonResponse
    {
        $actor = $this->authorizeAdmin($request);
        $validated = $request->validated();

        $this->ensureRoleCanBeManaged($actor, $validated['role']);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'message' => 'User created successfully.',
            'user' => $this->formatUser($user),
        ], 201);
    }

    public function update(AdminUpdateUserRequest $request, User $user): JsonResponse
    {
        $actor = $this->authorizeAdmin($request);
        $validated = $request->validated();

        $this->ensureRoleCanBeManaged($actor, $user->role);
        $this->ensureRoleCanBeManaged($actor, $validated['role']);

        $payload = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'role' => $validated['role'],
            'is_active' => $validated['is_active'],
        ];

        if (filled($validated['password'] ?? null)) {
            $payload['password'] = Hash::make($validated['password']);
        }

        $user->update($payload);

        return response()->json([
            'message' => 'User updated successfully.',
            'user' => $this->formatUser($user->refresh()),
        ]);
    }

    private function authorizeAdmin(Request $request): User
    {
        $user = SalesWorkspaceToken::resolveUser($request->bearerToken());

        abort_unless($user instanceof User && $user->isAdmin(), 403, 'Unauthorized admin workspace access.');

        return $user;
    }

    private function ensureRoleCanBeManaged(User $actor, string $role): void
    {
        if ($role === 'super_admin' && ! $actor->isSuperAdmin()) {
            abort(403, 'Only super admins can manage super admin accounts.');
        }
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'role' => $user->role,
            'is_active' => (bool) $user->is_active,
            'created_at' => $user->created_at?->toISOString(),
        ];
    }
}
