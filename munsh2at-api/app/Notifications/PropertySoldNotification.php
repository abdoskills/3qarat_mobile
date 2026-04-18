<?php

namespace App\Notifications;

use App\Filament\Resources\Leads\LeadResource;
use App\Models\Lead;
use Filament\Actions\Action;
use Filament\Notifications\Notification as FilamentNotification;
use Illuminate\Notifications\Notification;

class PropertySoldNotification extends Notification
{
    public function __construct(
        protected Lead $lead,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        $propertyTitle = $this->lead->property?->title ?? 'a property';
        $salesName = $this->lead->assignedSales?->name ?? 'a sales agent';
        $saleAmount = $this->lead->sale_amount !== null ? number_format((float) $this->lead->sale_amount, 2) . ' EGP' : 'not recorded';
        $commissionRate = $this->lead->commission_rate !== null ? number_format((float) $this->lead->commission_rate, 2) . '%' : 'not recorded';
        $commissionValue = $this->lead->commission_value !== null ? number_format((float) $this->lead->commission_value, 2) . ' EGP' : 'not recorded';

        return FilamentNotification::make()
            ->title('Property marked as sold')
            ->body("{$propertyTitle} was closed by {$salesName}. Sale: {$saleAmount}. Rate: {$commissionRate}. Commission: {$commissionValue}.")
            ->icon('heroicon-o-check-badge')
            ->success()
            ->actions([
                Action::make('reviewLead')
                    ->label('Review deal')
                    ->button()
                    ->url(LeadResource::getUrl('edit', ['record' => $this->lead])),
            ])
            ->getDatabaseMessage();
    }
}
