<?php

namespace App\Filament\Widgets;

use App\Filament\Support\SalesDashboardScope;
use App\Models\Lead;
use Filament\Widgets\ChartWidget;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;

class SalesClosingsChart extends ChartWidget
{
    protected static bool $isLazy = true;

    protected int|string|array $columnSpan = 2;

    public function getHeading(): string
    {
        return 'قيمة الإغلاقات خلال آخر 6 أشهر';
    }

    protected function getData(): array
    {
        $user = auth()->user();
        $cacheKey = sprintf('filament.dashboard.closings.%s', $user?->id ?? 'guest');

        $series = Cache::remember($cacheKey, now()->addSeconds(30), function () use ($user): array {
            $months = collect(range(5, 0, -1))
                ->map(fn (int $offset) => now()->startOfMonth()->subMonths($offset));
            $months = $months->push(now()->startOfMonth());

            $labels = $months
                ->map(fn (Carbon $month): string => $month->format('M Y'))
                ->all();

            $values = $months
                ->map(function (Carbon $month) use ($user): float {
                    $start = $month->copy()->startOfMonth();
                    $end = $month->copy()->endOfMonth();

                    return (float) SalesDashboardScope::leads($user)
                        ->where('status', Lead::STATUS_SOLD)
                        ->whereBetween('closed_at', [$start, $end])
                        ->sum('sale_amount');
                })
                ->all();

            return [
                'labels' => $labels,
                'values' => $values,
            ];
        });

        return [
            'datasets' => [
                [
                    'label' => 'قيمة الإغلاقات بالجنيه',
                    'data' => $series['values'],
                    'borderColor' => '#0f766e',
                    'backgroundColor' => 'rgba(15, 118, 110, 0.18)',
                    'fill' => true,
                    'tension' => 0.35,
                ],
            ],
            'labels' => $series['labels'],
        ];
    }

    protected function getType(): string
    {
        return 'line';
    }
}
