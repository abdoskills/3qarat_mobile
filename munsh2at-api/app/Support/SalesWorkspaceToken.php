<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Arr;

class SalesWorkspaceToken
{
    public static function issue(User $user): string
    {
        $payload = [
            'sub' => $user->id,
            'role' => $user->role,
            'exp' => now()->addHours(12)->timestamp,
        ];

        $encodedPayload = self::base64UrlEncode(json_encode($payload, JSON_THROW_ON_ERROR));
        $signature = self::sign($encodedPayload);

        return $encodedPayload.'.'.$signature;
    }

    public static function resolveUser(?string $token): ?User
    {
        if (! is_string($token) || ! str_contains($token, '.')) {
            return null;
        }

        [$encodedPayload, $signature] = explode('.', $token, 2);

        if (! hash_equals(self::sign($encodedPayload), $signature)) {
            return null;
        }

        $payload = json_decode(self::base64UrlDecode($encodedPayload), true);

        if (! is_array($payload) || (int) Arr::get($payload, 'exp', 0) < now()->timestamp) {
            return null;
        }

        $user = User::query()->find(Arr::get($payload, 'sub'));

        if (! $user instanceof User || ! $user->is_active || ! ($user->isSales() || $user->isAdmin())) {
            return null;
        }

        return $user;
    }

    private static function sign(string $encodedPayload): string
    {
        return hash_hmac('sha256', $encodedPayload, (string) config('app.key'));
    }

    private static function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $value): string
    {
        return base64_decode(strtr($value, '-_', '+/'));
    }
}
