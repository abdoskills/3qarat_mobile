<?php

namespace App\Filament\Widgets;

use App\Filament\Support\SalesDashboardScope;
use App\Models\Lead;
use App\Models\Property;
use App\Models\User;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Cache;

class SalesOverviewStats extends StatsOverviewWidget
{
    protected static bool $isLazy = true;

    protected function getStats(): array
    {
        $user = auth()->user();
        $isSales = $user instanceof User && $user->isSales();
        $cacheKey = sprintf('filament.dashboard.stats.%s.%s', $isSales ? 'sales' : 'admin', $user?->id ?? 'guest');

        $metrics = Cache::remember($cacheKey, now()->addSeconds(30), function () use ($user): array {
            $leadQuery = SalesDashboardScope::leads($user);
            $propertyQuery = SalesDashboardScope::properties($user);
            $soldLeadsQuery = (clone $leadQuery)->where('status', Lead::STATUS_SOLD);
            $closedDeals = $soldLeadsQuery->count();
            $totalDeals = (clone $leadQuery)->count();
            $averageTicket = (float) ((clone $soldLeadsQuery)->avg('sale_amount') ?? 0);

            return [
                'new_leads' => (clone $leadQuery)->where('status', Lead::STATUS_NEW)->count(),
                'in_progress_leads' => (clone $leadQuery)->where('status', Lead::STATUS_IN_PROGRESS)->count(),
                'sold_leads' => $closedDeals,
                'lost_leads' => (clone $leadQuery)->where('status', Lead::STATUS_LOST)->count(),
                'available_properties' => (clone $propertyQuery)->where('status', Property::STATUS_AVAILABLE)->count(),
                'sold_value' => (float) ((clone $soldLeadsQuery)->sum('sale_amount')),
                'commission_value' => (float) ((clone $soldLeadsQuery)->sum('commission_value')),
                'conversion_rate' => $totalDeals > 0 ? round(($closedDeals / $totalDeals) * 100, 1) : 0,
                'average_ticket' => $averageTicket,
            ];
        });

        return [
            Stat::make('New Leads', (string) $metrics['new_leads'])
                ->description($isSales ? 'Fresh leads assigned to you' : 'Fresh leads across the pipeline')
                ->color('gray'),
            Stat::make('In Progress', (string) $metrics['in_progress_leads'])
                ->description($isSales ? 'Deals you are actively working' : 'Deals currently under follow-up')
                ->color('warning'),
            Stat::make('Sold', (string) $metrics['sold_leads'])
                ->description($isSales ? 'Deals you have closed' : 'Closed deals across the team')
                ->color('success'),
            Stat::make('Lost', (string) $metrics['lost_leads'])
                ->description($isSales ? 'Deals that slipped from your pipeline' : 'Deals lost across the team')
                ->color('danger'),
            Stat::make('Available Properties', (string) $metrics['available_properties'])
                ->description($isSales ? 'Properties assigned to you and still available' : 'Available inventory in the marketplace')
                ->color('primary'),
            Stat::make('Sold Value', number_format($metrics['sold_value'], 2).' EGP')
                ->description($isSales ? 'Total closed value for your sold deals' : 'Total value of all closed deals')
                ->color('success'),
            Stat::make('Commission Value', number_format($metrics['commission_value'], 2).' EGP')
                ->description($isSales ? 'Commission generated from your closed deals' : 'Commission generated across all closed deals')
                ->color('info'),
            Stat::make('Conversion Rate', number_format($metrics['conversion_rate'], 1).'%')
                ->description($isSales ? 'Share of your leads converted into sales' : 'Share of all leads converted into sales')
                ->color('warning'),
            Stat::make('Average Ticket', number_format($metrics['average_ticket'], 2).' EGP')
                ->description($isSales ? 'Average value of your closed deals' : 'Average value of all closed deals')
                ->color('primary'),
        ];
    }
}
