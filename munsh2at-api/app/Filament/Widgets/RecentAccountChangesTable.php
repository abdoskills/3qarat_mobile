<?php

namespace App\Filament\Widgets;

use App\Models\User;
use Filament\Actions\Action;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class RecentAccountChangesTable extends TableWidget
{
    protected static ?string $heading = 'Recent Account Changes';

    protected static bool $isLazy = true;

    protected int|string|array $columnSpan = 'full';

    public static function canView(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isSuperAdmin();
    }

    public function table(Table $table): Table
    {
        return $table
            ->query(
                User::query()
                    ->select([
                        'id',
                        'name',
                        'email',
                        'role',
                        'is_active',
                        'created_at',
                        'updated_at',
                    ])
            )
            ->defaultSort('updated_at', 'desc')
            ->defaultPaginationPageOption(5)
            ->columns([
                Tables\Columns\TextColumn::make('name')
                    ->searchable(),
                Tables\Columns\TextColumn::make('email')
                    ->searchable(),
                Tables\Columns\TextColumn::make('role')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => str_replace('_', ' ', ucfirst($state))),
                Tables\Columns\IconColumn::make('is_active')
                    ->label('Active')
                    ->boolean(),
                Tables\Columns\TextColumn::make('updated_at')
                    ->label('Last Changed')
                    ->since(),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Created')
                    ->since(),
            ])
            ->actions([
                Action::make('manageAccount')
                    ->label('Manage')
                    ->icon('heroicon-m-pencil-square')
                    ->url(fn (User $record): string => "/admin/users/{$record->id}/edit"),
            ])
            ->paginated([5, 10, 25]);
    }
}
