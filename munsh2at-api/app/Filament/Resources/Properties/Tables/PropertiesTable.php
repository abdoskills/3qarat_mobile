<?php

namespace App\Filament\Resources\Properties\Tables;

use App\Models\Property;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class PropertiesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query
                ->select([
                    'id',
                    'title',
                    'price',
                    'status',
                    'sales_id',
                    'location',
                ])
                ->with([
                    'sales:id,name',
                ]))
            ->columns([
                TextColumn::make('title')->label('العقار')->sortable()->searchable(),
                TextColumn::make('price')
                    ->label('السعر')
                    ->formatStateUsing(fn ($state): string => $state !== null ? number_format((float) $state, 2).' جنيه' : '-')
                    ->sortable(),
                BadgeColumn::make('status')
                    ->label('الحالة')
                    ->formatStateUsing(fn (string $state): string => [
                        Property::STATUS_AVAILABLE => 'متاح',
                        Property::STATUS_SOLD_OUT => 'مباع',
                    ][$state] ?? $state)
                    ->colors([
                        'success' => Property::STATUS_AVAILABLE,
                        'danger' => Property::STATUS_SOLD_OUT,
                    ]),
                TextColumn::make('sales.name')->label('مسؤول المبيعات'),
                TextColumn::make('location')->label('الموقع')->toggleable(),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->options([
                        Property::STATUS_AVAILABLE => 'متاح',
                        Property::STATUS_SOLD_OUT => 'مباع',
                    ]),
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
