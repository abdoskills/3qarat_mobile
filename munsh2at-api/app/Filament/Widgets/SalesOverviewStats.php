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
            Stat::make('صفقات جديدة', (string) $metrics['new_leads'])
                ->description($isSales ? 'استفسارات جديدة مخصصة لك' : 'استفسارات جديدة في المسار')
                ->color('gray'),
            Stat::make('قيد المتابعة', (string) $metrics['in_progress_leads'])
                ->description($isSales ? 'صفقات تعمل عليها الآن' : 'صفقات قيد المتابعة')
                ->color('warning'),
            Stat::make('تم البيع', (string) $metrics['sold_leads'])
                ->description($isSales ? 'صفقات أغلقتها' : 'صفقات مغلقة على مستوى الفريق')
                ->color('success'),
            Stat::make('مفقودة', (string) $metrics['lost_leads'])
                ->description($isSales ? 'صفقات فقدتها من مسارك' : 'صفقات مفقودة على مستوى الفريق')
                ->color('danger'),
            Stat::make('العقارات المتاحة', (string) $metrics['available_properties'])
                ->description($isSales ? 'عقارات مخصصة لك وما زالت متاحة' : 'المخزون المتاح في المنصة')
                ->color('primary'),
            Stat::make('قيمة المبيعات', number_format($metrics['sold_value'], 2).' جنيه')
                ->description($isSales ? 'إجمالي قيمة صفقاتك المباعة' : 'إجمالي قيمة كل الصفقات المغلقة')
                ->color('success'),
            Stat::make('قيمة العمولة', number_format($metrics['commission_value'], 2).' جنيه')
                ->description($isSales ? 'العمولة الناتجة من صفقاتك المغلقة' : 'العمولة الناتجة من كل الصفقات المغلقة')
                ->color('info'),
            Stat::make('نسبة التحويل', number_format($metrics['conversion_rate'], 1).'%')
                ->description($isSales ? 'نسبة استفساراتك التي تحولت إلى مبيعات' : 'نسبة كل الاستفسارات التي تحولت إلى مبيعات')
                ->color('warning'),
            Stat::make('متوسط الصفقة', number_format($metrics['average_ticket'], 2).' جنيه')
                ->description($isSales ? 'متوسط قيمة صفقاتك المغلقة' : 'متوسط قيمة كل الصفقات المغلقة')
                ->color('primary'),
        ];
    }
}
