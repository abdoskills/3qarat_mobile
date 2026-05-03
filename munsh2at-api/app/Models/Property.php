<?php

namespace App\Models;

use App\Http\Controllers\Api\PropertyController;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Property extends Model
{
    public const STATUS_AVAILABLE = 'available';

    public const STATUS_SOLD_OUT = 'sold_out';

    protected $guarded = [];

    protected static function booted(): void
    {
        static::saved(function (self $property): void {
            PropertyController::flushPropertyCache($property->id);
        });

        static::deleted(function (self $property): void {
            PropertyController::flushPropertyCache($property->id);
        });
    }

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
        ];
    }

    public function images(): HasMany
    {
        return $this->hasMany(PropertyImage::class)->orderBy('sort_order');
    }

    public function sales(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sales_id');
    }

    public function broker(): BelongsTo
    {
        return $this->belongsTo(Broker::class);
    }

    public function leads(): HasMany
    {
        return $this->hasMany(Lead::class);
    }

    public function soldLead(): HasOne
    {
        return $this->hasOne(Lead::class)
            ->where('leads.status', Lead::STATUS_SOLD)
            ->latestOfMany();
    }

    public function getCoverImageAttribute(): ?string
    {
        return $this->images->first()?->image_path;
    }

    public function getImageUrlsAttribute(): array
    {
        return $this->images->pluck('image_path')->values()->all();
    }
}
