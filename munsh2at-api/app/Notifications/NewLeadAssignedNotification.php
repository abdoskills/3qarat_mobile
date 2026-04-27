<?php

namespace App\Notifications;

use App\Filament\Resources\Leads\LeadResource;
use App\Models\Lead;
use Filament\Actions\Action;
use Filament\Notifications\Notification as FilamentNotification;
use Illuminate\Notifications\Notification;

class NewLeadAssignedNotification extends Notification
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
        return FilamentNotification::make()
            ->title('تم إسناد استفسار جديد')
            ->body("{$this->lead->client_name} استفسر عن {$this->lead->property?->title}.")
            ->icon('heroicon-o-user-plus')
            ->warning()
            ->actions([
                Action::make('viewLead')
                    ->label('فتح الصفقة')
                    ->button()
                    ->url(LeadResource::getUrl('edit', ['record' => $this->lead])),
            ])
            ->getDatabaseMessage();
    }
}
