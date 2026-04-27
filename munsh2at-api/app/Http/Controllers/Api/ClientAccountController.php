<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LeadResource;
use App\Models\Lead;
use App\Models\User;
use App\Support\ClientAccountToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ClientAccountController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'password' => Hash::make($validated['password']),
            'role' => 'client',
            'is_active' => true,
        ]);

        $this->attachExistingLeads($user);

        return response()->json([
            'message' => 'تم إنشاء الحساب بنجاح.',
            'token' => ClientAccountToken::issue($user),
            'user' => $this->formatUser($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::query()
            ->where('email', $validated['email'])
            ->first();

        if (
            ! $user instanceof User
            || ! $user->is_active
            || ! $user->isClient()
            || ! Hash::check($validated['password'], $user->password)
        ) {
            throw ValidationException::withMessages([
                'email' => 'بيانات الدخول غير صحيحة.',
            ]);
        }

        $this->attachExistingLeads($user);

        return response()->json([
            'message' => 'تم تسجيل الدخول بنجاح.',
            'token' => ClientAccountToken::issue($user),
            'user' => $this->formatUser($user),
        ]);
    }

    public function profile(Request $request): JsonResponse
    {
        $user = $this->authorizeClient($request);
        $this->attachExistingLeads($user);

        $leads = Lead::query()
            ->with(['property', 'assignedSales'])
            ->where('client_user_id', $user->id)
            ->latest()
            ->get();

        return response()->json([
            'user' => $this->formatUser($user),
            'deals' => LeadResource::collection($leads),
        ]);
    }

    private function authorizeClient(Request $request): User
    {
        $user = ClientAccountToken::resolveUser($request->bearerToken());

        abort_unless($user instanceof User, 401, 'يجب تسجيل الدخول أولًا.');

        return $user;
    }

    private function attachExistingLeads(User $user): void
    {
        if (! filled($user->phone)) {
            return;
        }

        $normalizedUserPhone = $this->normalizePhone($user->phone);

        if ($normalizedUserPhone === '') {
            return;
        }

        $matchingLeadIds = Lead::query()
            ->whereNull('client_user_id')
            ->whereNotNull('client_phone')
            ->get(['id', 'client_phone'])
            ->filter(fn (Lead $lead): bool => $this->normalizePhone($lead->client_phone) === $normalizedUserPhone)
            ->pluck('id');

        if ($matchingLeadIds->isEmpty()) {
            return;
        }

        Lead::query()
            ->whereKey($matchingLeadIds)
            ->update(['client_user_id' => $user->id]);
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'role' => $user->role,
        ];
    }

    private function normalizePhone(string $value): string
    {
        return preg_replace('/\D+/', '', $value) ?? '';
    }
}
