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
        $propertyTitle = $this->lead->property?->title ?? 'عقار';
        $salesName = $this->lead->assignedSales?->name ?? 'مسؤول مبيعات';
        $saleAmount = $this->lead->sale_amount !== null ? number_format((float) $this->lead->sale_amount, 2).' جنيه' : 'غير مسجل';
        $commissionRate = $this->lead->commission_rate !== null ? number_format((float) $this->lead->commission_rate, 2).'%' : 'غير مسجل';
        $commissionValue = $this->lead->commission_value !== null ? number_format((float) $this->lead->commission_value, 2).' جنيه' : 'غير مسجل';

        return FilamentNotification::make()
            ->title('تم تسجيل العقار كمباع')
            ->body("تم إغلاق {$propertyTitle} بواسطة {$salesName}. قيمة البيع: {$saleAmount}. نسبة العمولة: {$commissionRate}. قيمة العمولة: {$commissionValue}.")
            ->icon('heroicon-o-check-badge')
            ->success()
            ->actions([
                Action::make('reviewLead')
                    ->label('مراجعة الصفقة')
                    ->button()
                    ->url(LeadResource::getUrl('edit', ['record' => $this->lead])),
            ])
            ->getDatabaseMessage();
    }
}
