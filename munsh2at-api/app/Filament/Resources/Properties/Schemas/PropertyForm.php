<?php

namespace App\Filament\Resources\Properties\Schemas;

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
                    ->required()
                    ->maxLength(255),
                TextInput::make('price')
                    ->numeric()
                    ->prefix('EGP')
                    ->required(),
                TextInput::make('location')
                    ->maxLength(255),
                TextInput::make('area')
                    ->maxLength(255),
                TextInput::make('bedrooms')
                    ->numeric()
                    ->minValue(0),
                TextInput::make('bathrooms')
                    ->numeric()
                    ->minValue(0),
                TextInput::make('garage')
                    ->numeric()
                    ->minValue(0),
                Select::make('status')
                    ->options([
                        Property::STATUS_AVAILABLE => 'Available',
                        Property::STATUS_SOLD_OUT => 'Sold Out',
                    ])
                    ->default(Property::STATUS_AVAILABLE)
                    ->required(),
                Select::make('sales_id')
                    ->relationship(
                        name: 'sales',
                        titleAttribute: 'name',
                        modifyQueryUsing: fn ($query) => $query->where('role', 'sales')->where('is_active', true),
                    )
                    ->searchable()
                    ->disabled(fn () => auth()->user() instanceof User && auth()->user()->isSales())
                    ->placeholder('Select salesperson'),
                Textarea::make('description')
                    ->rows(5)
                    ->columnSpanFull(),
                Repeater::make('images')
                    ->relationship()
                    ->schema([
                        TextInput::make('image_path')
                            ->label('Image URL')
                            ->url()
                            ->required(),
                        TextInput::make('sort_order')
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
