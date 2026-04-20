<?php

namespace App\Filament\Widgets;

use App\Filament\Support\SalesDashboardScope;
use App\Models\Lead;
use App\Models\User;
use Filament\Actions\Action;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class RecentSalesTable extends TableWidget
{
    protected static ?string $heading = 'Recent Closings';

    protected static bool $isLazy = true;

    protected int|string|array $columnSpan = 1;

    public function table(Table $table): Table
    {
        return $table
            ->query(
                SalesDashboardScope::leads(auth()->user())
                    ->select([
                        'id',
                        'client_name',
                        'property_id',
                        'assigned_to',
                        'sale_amount',
                        'commission_value',
                        'closed_at',
                    ])
                    ->with([
                        'property:id,title',
                        'assignedSales:id,name',
                    ])
                    ->where('status', Lead::STATUS_SOLD)
            )
            ->defaultSort('closed_at', 'desc')
            ->defaultPaginationPageOption(5)
            ->columns([
                Tables\Columns\TextColumn::make('client_name')
                    ->searchable(),
                Tables\Columns\TextColumn::make('property.title')
                    ->label('Property')
                    ->searchable(),
                Tables\Columns\TextColumn::make('assignedSales.name')
                    ->label('Sales')
                    ->toggleable(isToggledHiddenByDefault: ! $this->isAdmin()),
                Tables\Columns\TextColumn::make('sale_amount')
                    ->money('EGP')
                    ->sortable(),
                Tables\Columns\TextColumn::make('commission_value')
                    ->money('EGP')
                    ->sortable(),
                Tables\Columns\TextColumn::make('closed_at')
                    ->since()
                    ->label('Closed'),
            ])
            ->actions([
                Action::make('viewSale')
                    ->label('View')
                    ->icon('heroicon-m-eye')
                    ->url(fn (Lead $record): string => "/admin/leads/{$record->id}/edit"),
            ])
            ->paginated([5, 10, 25]);
    }

    protected function isAdmin(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin();
    }
}
