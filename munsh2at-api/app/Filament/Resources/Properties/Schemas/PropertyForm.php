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
                    ->label('عنوان العقار')
                    ->required()
                    ->maxLength(255),
                TextInput::make('price')
                    ->label('السعر')
                    ->numeric()
                    ->suffix('جنيه')
                    ->required(),
                TextInput::make('location')
                    ->label('الموقع')
                    ->maxLength(255),
                TextInput::make('area')
                    ->label('المساحة')
                    ->maxLength(255),
                TextInput::make('bedrooms')
                    ->label('غرف النوم')
                    ->numeric()
                    ->minValue(0),
                TextInput::make('bathrooms')
                    ->label('الحمامات')
                    ->numeric()
                    ->minValue(0),
                TextInput::make('garage')
                    ->label('الجراج')
                    ->numeric()
                    ->minValue(0),
                Select::make('status')
                    ->label('الحالة')
                    ->options([
                        Property::STATUS_AVAILABLE => 'متاح',
                        Property::STATUS_SOLD_OUT => 'مباع',
                    ])
                    ->default(Property::STATUS_AVAILABLE)
                    ->required(),
                Select::make('sales_id')
                    ->label('مسؤول المبيعات')
                    ->relationship(
                        name: 'sales',
                        titleAttribute: 'name',
                        modifyQueryUsing: fn ($query) => $query->where('role', 'sales')->where('is_active', true),
                    )
                    ->searchable()
                    ->disabled(fn () => auth()->user() instanceof User && auth()->user()->isSales())
                    ->placeholder('اختر مسؤول المبيعات'),
                Textarea::make('description')
                    ->label('الوصف')
                    ->rows(5)
                    ->columnSpanFull(),
                Repeater::make('images')
                    ->label('الصور')
                    ->relationship()
                    ->schema([
                        TextInput::make('image_path')
                            ->label('رابط الصورة')
                            ->url()
                            ->required(),
                        TextInput::make('sort_order')
                            ->label('ترتيب الصورة')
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
