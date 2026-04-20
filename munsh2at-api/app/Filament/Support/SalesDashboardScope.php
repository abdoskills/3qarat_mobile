<?php

namespace App\Filament\Support;

use App\Models\Lead;
use App\Models\Property;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

class SalesDashboardScope
{
    public static function isSales(?User $user): bool
    {
        return $user instanceof User && $user->isSales();
    }

    public static function leads(?User $user): Builder
    {
        $query = Lead::query();

        if (self::isSales($user)) {
            $query->where('assigned_to', $user->id);
        }

        return $query;
    }

    public static function properties(?User $user): Builder
    {
        $query = Property::query();

        if (self::isSales($user)) {
            $query->where('sales_id', $user->id);
        }

        return $query;
    }
}
