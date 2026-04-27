<?php

namespace App\Filament\Pages;

use App\Filament\Widgets\AssignedLeadsTable;
use App\Filament\Widgets\FollowUpLeadsTable;
use App\Filament\Widgets\OwnerUserStats;
use App\Filament\Widgets\RecentSalesTable;
use App\Filament\Widgets\RecentAccountChangesTable;
use App\Filament\Widgets\SalesClosingsChart;
use App\Filament\Widgets\SalesOverviewStats;
use App\Filament\Widgets\SalesPipelineChart;
use App\Models\User;
use Filament\Support\Icons\Heroicon;

class Dashboard extends \Filament\Pages\Dashboard
{
    protected static string|\BackedEnum|null $navigationIcon = Heroicon::OutlinedHome;

    protected static ?string $navigationLabel = 'لوحة التحكم';

    protected static ?int $navigationSort = -2;

    public function getHeading(): string
    {
        $user = auth()->user();

        if ($user instanceof User && $user->isSales()) {
            return 'لوحة المبيعات';
        }

        if ($user instanceof User && $user->isSuperAdmin()) {
            return 'لوحة المالك';
        }

        return 'لوحة الإدارة';
    }

    public function getSubheading(): ?string
    {
        $user = auth()->user();

        if ($user instanceof User && $user->isSales()) {
            return 'تابع الاستفسارات المخصصة لك والصفقات المفتوحة والمبيعات المكتملة من مكان واحد.';
        }

        if ($user instanceof User && $user->isSuperAdmin()) {
            return 'تابع المستخدمين والإداريين ونشاط المبيعات وآخر تغييرات الحسابات من مكان واحد.';
        }

        return 'تابع مسار الصفقات ومخزون العقارات ونشاط المبيعات العام.';
    }

    public function getWidgets(): array
    {
        $widgets = [
            SalesOverviewStats::class,
            SalesPipelineChart::class,
            SalesClosingsChart::class,
            FollowUpLeadsTable::class,
            RecentSalesTable::class,
            AssignedLeadsTable::class,
        ];

        $user = auth()->user();

        if ($user instanceof User && $user->isSuperAdmin()) {
            array_unshift($widgets, RecentAccountChangesTable::class);
            array_unshift($widgets, OwnerUserStats::class);
        }

        return $widgets;
    }
}
