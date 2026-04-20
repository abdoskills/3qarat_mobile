<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SalesWorkspaceLoginRequest;
use App\Models\User;
use App\Support\SalesWorkspaceToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class SalesWorkspaceAuthController extends Controller
{
    public function login(SalesWorkspaceLoginRequest $request): JsonResponse
    {
        $user = User::query()
            ->where('email', (string) $request->string('email'))
            ->first();

        if (
            ! $user instanceof User
            || ! $user->is_active
            || ! ($user->isSales() || $user->isAdmin())
            || ! Hash::check((string) $request->string('password'), $user->password)
        ) {
            return response()->json([
                'message' => 'Invalid staff credentials.',
            ], 422);
        }

        return response()->json([
            'token' => SalesWorkspaceToken::issue($user),
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }
}
