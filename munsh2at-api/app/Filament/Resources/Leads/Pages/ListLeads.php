<?php

namespace App\Filament\Resources\Leads\Pages;

use App\Filament\Resources\Leads\LeadResource;
use App\Models\Lead;
use App\Models\User;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;
use Filament\Schemas\Components\Tabs\Tab;
use Illuminate\Support\Facades\Cache;

class ListLeads extends ListRecords
{
    protected static string $resource = LeadResource::class;

    protected ?array $scopedLeadCounts = null;

    protected function getHeaderActions(): array
    {
        $user = auth()->user();

        return [
            CreateAction::make()->visible($user instanceof User && $user->isAdmin()),
        ];
    }

    public function getTabs(): array
    {
        $counts = $this->getScopedLeadCounts();

        return [
            'new' => Tab::make('جديد')
                ->badge((string) ($counts[Lead::STATUS_NEW] ?? 0))
                ->modifyQueryUsing(fn ($query) => $query->where('status', Lead::STATUS_NEW)),
            'in_progress' => Tab::make('قيد المتابعة')
                ->badge((string) ($counts[Lead::STATUS_IN_PROGRESS] ?? 0))
                ->modifyQueryUsing(fn ($query) => $query->where('status', Lead::STATUS_IN_PROGRESS)),
            'sold' => Tab::make('تم البيع')
                ->badge((string) ($counts[Lead::STATUS_SOLD] ?? 0))
                ->modifyQueryUsing(fn ($query) => $query->where('status', Lead::STATUS_SOLD)),
            'lost' => Tab::make('مفقود')
                ->badge((string) ($counts[Lead::STATUS_LOST] ?? 0))
                ->modifyQueryUsing(fn ($query) => $query->where('status', Lead::STATUS_LOST)),
        ];
    }

    public function getDefaultActiveTab(): string|int|null
    {
        return 'new';
    }

    protected function getScopedLeadCounts(): array
    {
        if ($this->scopedLeadCounts !== null) {
            return $this->scopedLeadCounts;
        }

        $user = auth()->user();
        $cacheKey = sprintf('filament.leads.tab-counts.%s.%s', $user instanceof User && $user->isSales() ? 'sales' : 'admin', $user?->id ?? 'guest');

        return $this->scopedLeadCounts = Cache::remember($cacheKey, now()->addSeconds(30), fn (): array => LeadResource::getEloquentQuery()
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status')
            ->map(fn ($count) => (int) $count)
            ->all());
    }
}
