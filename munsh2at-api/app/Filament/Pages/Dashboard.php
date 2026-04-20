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

    protected static ?string $navigationLabel = 'Dashboard';

    protected static ?int $navigationSort = -2;

    public function getHeading(): string
    {
        $user = auth()->user();

        if ($user instanceof User && $user->isSales()) {
            return 'Sales Dashboard';
        }

        if ($user instanceof User && $user->isSuperAdmin()) {
            return 'Owner Dashboard';
        }

        return 'Admin Dashboard';
    }

    public function getSubheading(): ?string
    {
        $user = auth()->user();

        if ($user instanceof User && $user->isSales()) {
            return 'Track your assigned leads, open deals, and completed sales in one place.';
        }

        if ($user instanceof User && $user->isSuperAdmin()) {
            return 'Monitor users, administrators, sales activity, and recent account changes from one place.';
        }

        return 'Monitor the pipeline, property inventory, and overall sales activity.';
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
