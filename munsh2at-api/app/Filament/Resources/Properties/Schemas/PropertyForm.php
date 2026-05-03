<?php

namespace App\Filament\Resources\Properties\Schemas;

use App\Models\Broker;
use App\Models\Property;
use App\Models\User;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class PropertyForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('title')
                    ->label('????? ??????')
                    ->required()
                    ->maxLength(255),
                TextInput::make('price')
                    ->label('?????')
                    ->numeric()
                    ->suffix('????')
                    ->required(),
                TextInput::make('location')
                    ->label('??????')
                    ->maxLength(255),
                TextInput::make('area')
                    ->label('???????')
                    ->maxLength(255),
                TextInput::make('bedrooms')
                    ->label('??? ?????')
                    ->numeric()
                    ->minValue(0),
                TextInput::make('bathrooms')
                    ->label('????????')
                    ->numeric()
                    ->minValue(0),
                TextInput::make('garage')
                    ->label('??????')
                    ->numeric()
                    ->minValue(0),
                Select::make('status')
                    ->label('??????')
                    ->options([
                        Property::STATUS_AVAILABLE => '????',
                        Property::STATUS_SOLD_OUT => '????',
                    ])
                    ->default(Property::STATUS_AVAILABLE)
                    ->required(),
                Select::make('sales_id')
                    ->label('????? ????????')
                    ->relationship(
                        name: 'sales',
                        titleAttribute: 'name',
                        modifyQueryUsing: fn ($query) => $query->where('role', 'sales')->where('is_active', true),
                    )
                    ->searchable()
                    ->disabled(fn () => auth()->user() instanceof User && auth()->user()->isSales())
                    ->placeholder('???? ????? ????????'),
                Select::make('broker_id')
                    ->label('???????')
                    ->relationship(name: 'broker', titleAttribute: 'name')
                    ->searchable()
                    ->preload()
                    ->createOptionForm([
                        TextInput::make('name')
                            ->label('??? ???????')
                            ->required()
                            ->maxLength(255)
                            ->unique(Broker::class, 'name'),
                    ])
                    ->required(),
                Textarea::make('description')
                    ->label('?????')
                    ->rows(5)
                    ->columnSpanFull(),
                Repeater::make('images')
                    ->label('?????')
                    ->relationship()
                    ->schema([
                        TextInput::make('image_path')
                            ->label('???? ??????')
                            ->url()
                            ->required(),
                        TextInput::make('sort_order')
                            ->label('????? ??????')
                            ->numeric()
                            ->default(0)
                            ->required(),
                    ])
                    ->columnSpanFull()
                    ->defaultItems(0)
                    ->collapsible(),
            ]);
    }
}
