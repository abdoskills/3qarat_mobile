<?php

namespace App\Filament\Resources\Properties\Tables;

use App\Models\Property;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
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
                \Filament\Tables\Columns\TextColumn::make('title')->sortable()->searchable(),
                \Filament\Tables\Columns\TextColumn::make('price')->money('EGP')->sortable(),
                \Filament\Tables\Columns\BadgeColumn::make('status')
                    ->colors([
                        'success' => Property::STATUS_AVAILABLE,
                        'danger' => Property::STATUS_SOLD_OUT,
                    ]),
                \Filament\Tables\Columns\TextColumn::make('sales.name')->label('Assigned To'),
                \Filament\Tables\Columns\TextColumn::make('location')->toggleable(),
            ])
            ->filters([
                \Filament\Tables\Filters\SelectFilter::make('status')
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
