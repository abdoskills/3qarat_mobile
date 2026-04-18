<?php

namespace App\Filament\Resources\Leads\Schemas;

use App\Models\Lead;
use App\Models\User;
use Filament\Forms\Get;
use Filament\Schemas\Schema;

class LeadForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                \Filament\Forms\Components\TextInput::make('client_name')
                    ->required()
                    ->maxLength(255),
                \Filament\Forms\Components\TextInput::make('client_phone')
                    ->required()
                    ->maxLength(20),
                \Filament\Forms\Components\Select::make('property_id')
                    ->relationship('property', 'title')
                    ->searchable()
                    ->disabled(fn () => auth()->user() instanceof User && auth()->user()->isSales())
                    ->required(),
                \Filament\Forms\Components\Select::make('assigned_to')
                    ->relationship('assignedSales', 'name')
                    ->searchable()
                    ->disabled(fn () => auth()->user() instanceof User && auth()->user()->isSales()),
                \Filament\Forms\Components\Select::make('status')
                    ->options([
                        Lead::STATUS_NEW => 'New',
                        Lead::STATUS_IN_PROGRESS => 'In Progress',
                        Lead::STATUS_SOLD => 'Sold',
                        Lead::STATUS_LOST => 'Lost',
                    ])
                    ->live()
                    ->default(Lead::STATUS_NEW)
                    ->required(),
                \Filament\Forms\Components\TextInput::make('sale_amount')
                    ->numeric()
                    ->prefix('EGP')
                    ->required(fn (Get $get): bool => $get('status') === Lead::STATUS_SOLD)
                    ->visible(fn (Get $get): bool => $get('status') === Lead::STATUS_SOLD)
                    ->minValue(0),
                \Filament\Forms\Components\TextInput::make('commission_rate')
                    ->numeric()
                    ->suffix('%')
                    ->required(fn (Get $get): bool => $get('status') === Lead::STATUS_SOLD)
                    ->visible(fn (Get $get): bool => $get('status') === Lead::STATUS_SOLD)
                    ->minValue(0)
                    ->maxValue(100),
                \Filament\Forms\Components\Placeholder::make('commission_value_preview')
                    ->label('Commission Value')
                    ->visible(fn (Get $get): bool => $get('status') === Lead::STATUS_SOLD)
                    ->content(function (Get $get): string {
                        $saleAmount = (float) ($get('sale_amount') ?? 0);
                        $commissionRate = (float) ($get('commission_rate') ?? 0);
                        $commissionValue = $saleAmount > 0 && $commissionRate > 0
                            ? round(($saleAmount * $commissionRate) / 100, 2)
                            : 0;

                        return number_format($commissionValue, 2) . ' EGP';
                    }),
                \Filament\Forms\Components\Textarea::make('client_note')
                    ->rows(3)
                    ->disabled(fn () => auth()->user() instanceof User && auth()->user()->isSales()),
                \Filament\Forms\Components\Textarea::make('sales_note')
                    ->rows(4),
            ]);
    }
}
