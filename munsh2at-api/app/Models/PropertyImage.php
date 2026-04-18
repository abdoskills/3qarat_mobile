<?php

namespace App\Models;

use App\Http\Controllers\Api\PropertyController;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PropertyImage extends Model
{
    protected $guarded = [];

    protected static function booted(): void
    {
        static::saved(function (self $image): void {
            PropertyController::flushPropertyCache($image->property_id);
        });

        static::deleted(function (self $image): void {
            PropertyController::flushPropertyCache($image->property_id);
        });
    }

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }
}
