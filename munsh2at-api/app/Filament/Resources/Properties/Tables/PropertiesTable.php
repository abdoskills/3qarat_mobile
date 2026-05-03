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
                    'broker_id',
                    'location',
                ])
                ->with([
                    'sales:id,name',
                    'broker:id,name',
                ]))
            ->columns([
                TextColumn::make('title')->label('??????')->sortable()->searchable(),
                TextColumn::make('broker.name')->label('???????')->searchable(),
                TextColumn::make('price')
                    ->label('?????')
                    ->formatStateUsing(fn ($state): string => $state !== null ? number_format((float) $state, 2).' ????' : '-')
                    ->sortable(),
                BadgeColumn::make('status')
                    ->label('??????')
                    ->formatStateUsing(fn (string $state): string => [
                        Property::STATUS_AVAILABLE => '????',
                        Property::STATUS_SOLD_OUT => '????',
                    ][$state] ?? $state)
                    ->colors([
                        'success' => Property::STATUS_AVAILABLE,
                        'danger' => Property::STATUS_SOLD_OUT,
                    ]),
                TextColumn::make('sales.name')->label('????? ????????'),
                TextColumn::make('location')->label('??????')->toggleable(),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->options([
                        Property::STATUS_AVAILABLE => '????',
                        Property::STATUS_SOLD_OUT => '????',
                    ]),
                SelectFilter::make('broker_id')
                    ->label('???????')
                    ->relationship('broker', 'name')
                    ->searchable()
                    ->preload(),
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
