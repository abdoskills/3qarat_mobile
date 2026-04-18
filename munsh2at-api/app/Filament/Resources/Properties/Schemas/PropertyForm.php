<?php

namespace App\Filament\Resources\Properties\Schemas;

use App\Models\Property;
use App\Models\User;
use Filament\Schemas\Schema;

class PropertyForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                \Filament\Forms\Components\TextInput::make('title')
                    ->required()
                    ->maxLength(255),
                \Filament\Forms\Components\TextInput::make('price')
                    ->numeric()
                    ->prefix('EGP')
                    ->required(),
                \Filament\Forms\Components\TextInput::make('location')
                    ->maxLength(255),
                \Filament\Forms\Components\TextInput::make('area')
                    ->maxLength(255),
                \Filament\Forms\Components\TextInput::make('bedrooms')
                    ->numeric()
                    ->minValue(0),
                \Filament\Forms\Components\TextInput::make('bathrooms')
                    ->numeric()
                    ->minValue(0),
                \Filament\Forms\Components\TextInput::make('garage')
                    ->numeric()
                    ->minValue(0),
                \Filament\Forms\Components\Select::make('status')
                    ->options([
                        Property::STATUS_AVAILABLE => 'Available',
                        Property::STATUS_SOLD_OUT => 'Sold Out',
                    ])
                    ->default(Property::STATUS_AVAILABLE)
                    ->required(),
                \Filament\Forms\Components\Select::make('sales_id')
                    ->relationship(
                        name: 'sales',
                        titleAttribute: 'name',
                        modifyQueryUsing: fn ($query) => $query->where('role', 'sales')->where('is_active', true),
                    )
                    ->searchable()
                    ->disabled(fn () => auth()->user() instanceof User && auth()->user()->isSales())
                    ->placeholder('Select salesperson'),
                \Filament\Forms\Components\Textarea::make('description')
                    ->rows(5)
                    ->columnSpanFull(),
                \Filament\Forms\Components\Repeater::make('images')
                    ->relationship()
                    ->schema([
                        \Filament\Forms\Components\TextInput::make('image_path')
                            ->label('Image URL')
                            ->url()
                            ->required(),
                        \Filament\Forms\Components\TextInput::make('sort_order')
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
