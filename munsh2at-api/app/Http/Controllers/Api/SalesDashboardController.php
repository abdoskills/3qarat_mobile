<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\Property;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;

class SalesDashboardController extends Controller
{
    private const CACHE_KEY = 'api.sales-dashboard.summary';

    private const CACHE_TTL_SECONDS = 120;

    public function show(): JsonResponse
    {
        $payload = Cache::remember(
            self::CACHE_KEY,
            now()->addSeconds(self::CACHE_TTL_SECONDS),
            function (): array {
                $soldQuery = Lead::query()->where('status', Lead::STATUS_SOLD);
                $totalLeads = Lead::query()->count();
                $soldLeads = (clone $soldQuery)->count();

                $recentSales = (clone $soldQuery)
                    ->with(['property:id,title', 'assignedSales:id,name'])
                    ->latest('closed_at')
                    ->limit(5)
                    ->get()
                    ->map(fn (Lead $lead): array => [
                        'id' => $lead->id,
                        'client_name' => $lead->client_name,
                        'property_title' => $lead->property?->title,
                        'assigned_sales_name' => $lead->assignedSales?->name,
                        'sale_amount' => (float) ($lead->sale_amount ?? 0),
                        'commission_value' => (float) ($lead->commission_value ?? 0),
                        'closed_at' => $lead->closed_at?->toISOString(),
                    ])
                    ->all();

                $followUpLeads = Lead::query()
                    ->whereIn('status', [Lead::STATUS_NEW, Lead::STATUS_IN_PROGRESS])
                    ->with(['property:id,title', 'assignedSales:id,name'])
                    ->oldest('contacted_at')
                    ->oldest('created_at')
                    ->limit(6)
                    ->get()
                    ->map(fn (Lead $lead): array => [
                        'id' => $lead->id,
                        'client_name' => $lead->client_name,
                        'property_title' => $lead->property?->title,
                        'assigned_sales_name' => $lead->assignedSales?->name,
                        'status' => $lead->status,
                        'contacted_at' => $lead->contacted_at?->toISOString(),
                        'created_at' => $lead->created_at?->toISOString(),
                    ])
                    ->all();

                $monthlyClosings = collect(range(5, 0, -1))
                    ->map(fn (int $offset) => now()->startOfMonth()->subMonths($offset))
                    ->push(now()->startOfMonth())
                    ->map(function (Carbon $month): array {
                        $start = $month->copy()->startOfMonth();
                        $end = $month->copy()->endOfMonth();

                        return [
                            'label' => $month->format('M Y'),
                            'value' => (float) Lead::query()
                                ->where('status', Lead::STATUS_SOLD)
                                ->whereBetween('closed_at', [$start, $end])
                                ->sum('sale_amount'),
                        ];
                    })
                    ->all();

                return [
                    'summary' => [
                        'new_leads' => Lead::query()->where('status', Lead::STATUS_NEW)->count(),
                        'in_progress_leads' => Lead::query()->where('status', Lead::STATUS_IN_PROGRESS)->count(),
                        'sold_leads' => $soldLeads,
                        'lost_leads' => Lead::query()->where('status', Lead::STATUS_LOST)->count(),
                        'available_properties' => Property::query()->where('status', Property::STATUS_AVAILABLE)->count(),
                        'sold_value' => (float) ((clone $soldQuery)->sum('sale_amount')),
                        'commission_value' => (float) ((clone $soldQuery)->sum('commission_value')),
                        'conversion_rate' => $totalLeads > 0 ? round(($soldLeads / $totalLeads) * 100, 1) : 0,
                        'average_ticket' => (float) ((clone $soldQuery)->avg('sale_amount') ?? 0),
                    ],
                    'pipeline' => [
                        'new' => Lead::query()->where('status', Lead::STATUS_NEW)->count(),
                        'in_progress' => Lead::query()->where('status', Lead::STATUS_IN_PROGRESS)->count(),
                        'sold' => $soldLeads,
                        'lost' => Lead::query()->where('status', Lead::STATUS_LOST)->count(),
                    ],
                    'recent_sales' => $recentSales,
                    'follow_up_leads' => $followUpLeads,
                    'monthly_closings' => $monthlyClosings,
                ];
            }
        );

        return response()->json($payload);
    }
}
