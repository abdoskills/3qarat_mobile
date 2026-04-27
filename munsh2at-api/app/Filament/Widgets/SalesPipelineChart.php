<?php

namespace App\Filament\Widgets;

use App\Filament\Support\SalesDashboardScope;
use App\Models\Lead;
use App\Models\User;
use Filament\Widgets\ChartWidget;
use Illuminate\Support\Facades\Cache;

class SalesPipelineChart extends ChartWidget
{
    protected static bool $isLazy = true;

    protected int|string|array $columnSpan = 1;

    public function getHeading(): string
    {
        return 'توزيع مسار الصفقات';
    }

    protected function getData(): array
    {
        $user = auth()->user();
        $isSales = $user instanceof User && $user->isSales();
        $cacheKey = sprintf('filament.dashboard.pipeline.%s.%s', $isSales ? 'sales' : 'admin', $user?->id ?? 'guest');

        $counts = Cache::remember($cacheKey, now()->addSeconds(30), function () use ($user): array {
            $leadQuery = SalesDashboardScope::leads($user);

            return [
                'new' => (clone $leadQuery)->where('status', Lead::STATUS_NEW)->count(),
                'in_progress' => (clone $leadQuery)->where('status', Lead::STATUS_IN_PROGRESS)->count(),
                'sold' => (clone $leadQuery)->where('status', Lead::STATUS_SOLD)->count(),
                'lost' => (clone $leadQuery)->where('status', Lead::STATUS_LOST)->count(),
            ];
        });

        return [
            'datasets' => [
                [
                    'label' => 'الصفقات',
                    'data' => [
                        $counts['new'],
                        $counts['in_progress'],
                        $counts['sold'],
                        $counts['lost'],
                    ],
                    'backgroundColor' => ['#94a3b8', '#f59e0b', '#22c55e', '#ef4444'],
                ],
            ],
            'labels' => ['جديد', 'قيد المتابعة', 'تم البيع', 'مفقود'],
        ];
    }

    protected function getType(): string
    {
        return 'doughnut';
    }
}
