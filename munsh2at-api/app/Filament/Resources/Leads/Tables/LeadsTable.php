<?php

namespace App\Filament\Resources\Leads\Tables;

use App\Models\Lead;
use App\Models\User;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class LeadsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query
                ->select([
                    'id',
                    'client_name',
                    'client_phone',
                    'property_id',
                    'assigned_to',
                    'status',
                    'sale_amount',
                    'commission_value',
                    'created_at',
                ])
                ->with([
                    'property:id,title',
                    'assignedSales:id,name',
                ]))
            ->columns([
                TextColumn::make('client_name')->label('اسم العميل')->searchable(),
                TextColumn::make('client_phone')->label('رقم الهاتف'),
                TextColumn::make('property.title')->label('العقار'),
                TextColumn::make('assignedSales.name')->label('مسؤول المبيعات'),
                BadgeColumn::make('status')
                    ->label('الحالة')
                    ->formatStateUsing(fn (string $state): string => [
                        Lead::STATUS_NEW => 'جديد',
                        Lead::STATUS_IN_PROGRESS => 'قيد المتابعة',
                        Lead::STATUS_SOLD => 'تم البيع',
                        Lead::STATUS_LOST => 'مفقود',
                    ][$state] ?? $state)
                    ->colors([
                        'gray' => Lead::STATUS_NEW,
                        'warning' => Lead::STATUS_IN_PROGRESS,
                        'success' => Lead::STATUS_SOLD,
                        'danger' => Lead::STATUS_LOST,
                    ]),
                TextColumn::make('sale_amount')
                    ->label('قيمة البيع')
                    ->formatStateUsing(fn ($state): string => $state !== null ? number_format((float) $state, 2).' جنيه' : '-')
                    ->toggleable(),
                TextColumn::make('commission_value')
                    ->label('العمولة')
                    ->formatStateUsing(fn ($state): string => $state !== null ? number_format((float) $state, 2).' جنيه' : '-')
                    ->toggleable(),
                TextColumn::make('created_at')->label('تاريخ الإنشاء')->dateTime()->sortable(),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->options([
                        Lead::STATUS_NEW => 'جديد',
                        Lead::STATUS_IN_PROGRESS => 'قيد المتابعة',
                        Lead::STATUS_SOLD => 'تم البيع',
                        Lead::STATUS_LOST => 'مفقود',
                    ]),
            ])
            ->recordActions([
                Action::make('markInProgress')
                    ->label('نقل إلى قيد المتابعة')
                    ->icon('heroicon-m-play')
                    ->color('warning')
                    ->visible(fn (Lead $record): bool => in_array($record->status, [Lead::STATUS_NEW, Lead::STATUS_LOST], true))
                    ->action(fn (Lead $record) => $record->update(['status' => Lead::STATUS_IN_PROGRESS])),
                Action::make('markSold')
                    ->label('تسجيل كمباع')
                    ->icon('heroicon-m-check-badge')
                    ->color('success')
                    ->visible(fn (Lead $record): bool => $record->status === Lead::STATUS_IN_PROGRESS)
                    ->form([
                        TextInput::make('sale_amount')
                            ->label('قيمة البيع')
                            ->numeric()
                            ->suffix('جنيه')
                            ->required()
                            ->minValue(0),
                        TextInput::make('commission_rate')
                            ->label('نسبة العمولة')
                            ->numeric()
                            ->suffix('%')
                            ->required()
                            ->minValue(0)
                            ->maxValue(100),
                    ])
                    ->requiresConfirmation()
                    ->action(fn (Lead $record, array $data) => $record->update([
                        'status' => Lead::STATUS_SOLD,
                        'sale_amount' => $data['sale_amount'],
                        'commission_rate' => $data['commission_rate'],
                    ])),
                Action::make('markLost')
                    ->label('تسجيل كمفقود')
                    ->icon('heroicon-m-x-circle')
                    ->color('danger')
                    ->visible(fn (Lead $record): bool => in_array($record->status, [Lead::STATUS_NEW, Lead::STATUS_IN_PROGRESS], true))
                    ->action(fn (Lead $record) => $record->update(['status' => Lead::STATUS_LOST])),
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make()
                        ->visible(fn (): bool => auth()->user() instanceof User && auth()->user()->isAdmin()),
                ]),
            ]);
    }
}
