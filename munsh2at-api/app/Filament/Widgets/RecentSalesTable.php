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
    protected static ?string $heading = 'أحدث الإغلاقات';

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
                    ->label('اسم العميل')
                    ->searchable(),
                Tables\Columns\TextColumn::make('property.title')
                    ->label('العقار')
                    ->searchable(),
                Tables\Columns\TextColumn::make('assignedSales.name')
                    ->label('مسؤول المبيعات')
                    ->toggleable(isToggledHiddenByDefault: ! $this->isAdmin()),
                Tables\Columns\TextColumn::make('sale_amount')
                    ->label('قيمة البيع')
                    ->formatStateUsing(fn ($state): string => $state !== null ? number_format((float) $state, 2).' جنيه' : '-')
                    ->sortable(),
                Tables\Columns\TextColumn::make('commission_value')
                    ->label('العمولة')
                    ->formatStateUsing(fn ($state): string => $state !== null ? number_format((float) $state, 2).' جنيه' : '-')
                    ->sortable(),
                Tables\Columns\TextColumn::make('closed_at')
                    ->since()
                    ->label('تاريخ الإغلاق'),
            ])
            ->actions([
                Action::make('viewSale')
                    ->label('عرض')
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
