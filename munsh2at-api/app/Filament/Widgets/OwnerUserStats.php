<?php

namespace App\Filament\Widgets;

use App\Models\User;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Cache;

class OwnerUserStats extends StatsOverviewWidget
{
    protected static bool $isLazy = true;

    protected int|string|array $columnSpan = 'full';

    public static function canView(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isSuperAdmin();
    }

    protected function getStats(): array
    {
        $metrics = Cache::remember('filament.dashboard.owner-user-stats', now()->addSeconds(30), function (): array {
            return [
                'total_users' => User::query()->count(),
                'active_admins' => User::query()->where('role', 'admin')->where('is_active', true)->count(),
                'active_sales' => User::query()->where('role', 'sales')->where('is_active', true)->count(),
                'super_admins' => User::query()->where('role', 'super_admin')->where('is_active', true)->count(),
            ];
        });

        return [
            Stat::make('إجمالي المستخدمين', (string) $metrics['total_users'])
                ->description('كل الحسابات داخل المنصة')
                ->color('primary'),
            Stat::make('الإداريون النشطون', (string) $metrics['active_admins'])
                ->description('مديرون لديهم صلاحية دخول اللوحة')
                ->color('warning'),
            Stat::make('المبيعات النشطون', (string) $metrics['active_sales'])
                ->description('أعضاء مبيعات يعملون على مسار الصفقات')
                ->color('success'),
            Stat::make('الإدارة العليا', (string) $metrics['super_admins'])
                ->description('حسابات مالكة بصلاحية كاملة')
                ->color('danger'),
        ];
    }
}
