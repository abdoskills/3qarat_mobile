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
            Stat::make('Total Users', (string) $metrics['total_users'])
                ->description('All accounts in the platform')
                ->color('primary'),
            Stat::make('Active Admins', (string) $metrics['active_admins'])
                ->description('Managers with dashboard access')
                ->color('warning'),
            Stat::make('Active Sales', (string) $metrics['active_sales'])
                ->description('Sales users working the pipeline')
                ->color('success'),
            Stat::make('Super Admins', (string) $metrics['super_admins'])
                ->description('Full-control owner accounts')
                ->color('danger'),
        ];
    }
}
