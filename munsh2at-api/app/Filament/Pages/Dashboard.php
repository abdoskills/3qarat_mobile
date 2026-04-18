<?php

namespace App\Filament\Pages;

use App\Filament\Widgets\AssignedLeadsTable;
use App\Filament\Widgets\SalesOverviewStats;
use App\Models\User;

class Dashboard extends \Filament\Pages\Dashboard
{
    protected static string|\BackedEnum|null $navigationIcon = \Filament\Support\Icons\Heroicon::OutlinedHome;

    protected static ?string $navigationLabel = 'Dashboard';

    protected static ?int $navigationSort = -2;

    public function getHeading(): string
    {
        $user = auth()->user();

        if ($user instanceof User && $user->isSales()) {
            return 'Sales Dashboard';
        }

        return 'Admin Dashboard';
    }

    public function getSubheading(): ?string
    {
        $user = auth()->user();

        if ($user instanceof User && $user->isSales()) {
            return 'Track your assigned leads, open deals, and completed sales in one place.';
        }

        return 'Monitor the pipeline, property inventory, and overall sales activity.';
    }

    public function getWidgets(): array
    {
        return [
            SalesOverviewStats::class,
            AssignedLeadsTable::class,
        ];
    }
}
