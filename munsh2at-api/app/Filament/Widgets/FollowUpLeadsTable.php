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
    protected static ?string $heading = 'Needs Follow-Up';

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
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('property.title')
                    ->label('Property')
                    ->searchable(),
                Tables\Columns\BadgeColumn::make('status')
                    ->colors([
                        'gray' => Lead::STATUS_NEW,
                        'warning' => Lead::STATUS_IN_PROGRESS,
                    ]),
                Tables\Columns\TextColumn::make('contacted_at')
                    ->label('Last Contact')
                    ->since()
                    ->placeholder('Not contacted yet'),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Lead Age')
                    ->since(),
            ])
            ->actions([
                Action::make('openLead')
                    ->label('Open Lead')
                    ->icon('heroicon-m-arrow-right')
                    ->url(fn (Lead $record): string => "/admin/leads/{$record->id}/edit"),
            ])
            ->paginated([5, 10, 25]);
    }
}
