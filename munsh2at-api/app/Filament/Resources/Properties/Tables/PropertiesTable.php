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
                TextColumn::make('title')->sortable()->searchable(),
                TextColumn::make('price')->money('EGP')->sortable(),
                BadgeColumn::make('status')
                    ->colors([
                        'success' => Property::STATUS_AVAILABLE,
                        'danger' => Property::STATUS_SOLD_OUT,
                    ]),
                TextColumn::make('sales.name')->label('Assigned To'),
                TextColumn::make('location')->toggleable(),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->options([
                        Property::STATUS_AVAILABLE => 'Available',
                        Property::STATUS_SOLD_OUT => 'Sold Out',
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
