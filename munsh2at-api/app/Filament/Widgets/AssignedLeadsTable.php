<?php

namespace App\Filament\Widgets;

use App\Models\Lead;
use App\Models\User;
use Filament\Actions\Action;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;
use Illuminate\Database\Eloquent\Builder;

class AssignedLeadsTable extends TableWidget
{
    protected static ?string $heading = 'Priority Leads';

    protected static bool $isLazy = true;

    protected int|string|array $columnSpan = 'full';

    public function table(Table $table): Table
    {
        return $table
            ->query($this->getScopedQuery())
            ->defaultPaginationPageOption(5)
            ->defaultSort('created_at', 'desc')
            ->columns([
                Tables\Columns\TextColumn::make('client_name')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('property.title')
                    ->label('Property')
                    ->searchable(),
                Tables\Columns\TextColumn::make('assignedSales.name')
                    ->label('Assigned To')
                    ->toggleable(isToggledHiddenByDefault: ! $this->isAdmin()),
                Tables\Columns\BadgeColumn::make('status')
                    ->colors([
                        'gray' => Lead::STATUS_NEW,
                        'warning' => Lead::STATUS_IN_PROGRESS,
                        'success' => Lead::STATUS_SOLD,
                        'danger' => Lead::STATUS_LOST,
                    ]),
                Tables\Columns\TextColumn::make('created_at')
                    ->since()
                    ->label('Received'),
            ])
            ->actions([
                Action::make('openPipeline')
                    ->label('Open Pipeline')
                    ->icon('heroicon-m-arrow-right')
                    ->url(fn (Lead $record): string => "/admin/leads/{$record->id}/edit"),
            ])
            ->paginated([5, 10, 25]);
    }

    protected function getScopedQuery(): Builder
    {
        $user = auth()->user();
        $query = Lead::query()
            ->select([
                'id',
                'client_name',
                'property_id',
                'assigned_to',
                'status',
                'created_at',
            ])
            ->with([
                'property:id,title',
                'assignedSales:id,name',
            ])
            ->whereIn('status', [Lead::STATUS_NEW, Lead::STATUS_IN_PROGRESS, Lead::STATUS_SOLD]);

        if ($user instanceof User && $user->isSales()) {
            $query->where('assigned_to', $user->id);
        }

        return $query;
    }

    protected function isAdmin(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin();
    }
}
