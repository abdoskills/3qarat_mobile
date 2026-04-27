<?php

namespace App\Filament\Widgets;

use App\Filament\Support\SalesDashboardScope;
use App\Models\Lead;
use Filament\Actions\Action;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class FollowUpLeadsTable extends TableWidget
{
    protected static ?string $heading = 'تحتاج إلى متابعة';

    protected static bool $isLazy = true;

    protected int|string|array $columnSpan = 2;

    public function table(Table $table): Table
    {
        return $table
            ->query(
                SalesDashboardScope::leads(auth()->user())
                    ->select([
                        'id',
                        'client_name',
                        'property_id',
                        'status',
                        'contacted_at',
                        'created_at',
                    ])
                    ->with(['property:id,title'])
                    ->whereIn('status', [Lead::STATUS_NEW, Lead::STATUS_IN_PROGRESS])
            )
            ->defaultSort('created_at')
            ->defaultPaginationPageOption(5)
            ->columns([
                Tables\Columns\TextColumn::make('client_name')
                    ->label('اسم العميل')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('property.title')
                    ->label('العقار')
                    ->searchable(),
                Tables\Columns\BadgeColumn::make('status')
                    ->label('الحالة')
                    ->formatStateUsing(fn (string $state): string => [
                        Lead::STATUS_NEW => 'جديد',
                        Lead::STATUS_IN_PROGRESS => 'قيد المتابعة',
                    ][$state] ?? $state)
                    ->colors([
                        'gray' => Lead::STATUS_NEW,
                        'warning' => Lead::STATUS_IN_PROGRESS,
                    ]),
                Tables\Columns\TextColumn::make('contacted_at')
                    ->label('آخر تواصل')
                    ->since()
                    ->placeholder('لم يتم التواصل بعد'),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('عمر الصفقة')
                    ->since(),
            ])
            ->actions([
                Action::make('openLead')
                    ->label('فتح الصفقة')
                    ->icon('heroicon-m-arrow-right')
                    ->url(fn (Lead $record): string => "/admin/leads/{$record->id}/edit"),
            ])
            ->paginated([5, 10, 25]);
    }
}
