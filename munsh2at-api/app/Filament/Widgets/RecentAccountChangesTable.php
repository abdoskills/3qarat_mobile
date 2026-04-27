<?php

namespace App\Filament\Widgets;

use App\Models\User;
use Filament\Actions\Action;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class RecentAccountChangesTable extends TableWidget
{
    protected static ?string $heading = 'آخر تغييرات الحسابات';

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
                    ->label('الاسم')
                    ->searchable(),
                Tables\Columns\TextColumn::make('email')
                    ->label('البريد الإلكتروني')
                    ->searchable(),
                Tables\Columns\TextColumn::make('role')
                    ->label('الصلاحية')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => [
                        'super_admin' => 'إدارة عليا',
                        'admin' => 'إدارة',
                        'sales' => 'مبيعات',
                        'client' => 'عميل',
                    ][$state] ?? $state),
                Tables\Columns\IconColumn::make('is_active')
                    ->label('نشط')
                    ->boolean(),
                Tables\Columns\TextColumn::make('updated_at')
                    ->label('آخر تغيير')
                    ->since(),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('تاريخ الإنشاء')
                    ->since(),
            ])
            ->actions([
                Action::make('manageAccount')
                    ->label('إدارة')
                    ->icon('heroicon-m-pencil-square')
                    ->url(fn (User $record): string => "/admin/users/{$record->id}/edit"),
            ])
            ->paginated([5, 10, 25]);
    }
}
