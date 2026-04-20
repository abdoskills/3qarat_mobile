<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PropertyActivity extends Model
{
    public const EVENT_PROPERTY_VIEWED = 'property_viewed';

    public const EVENT_INQUIRY_OPENED = 'inquiry_opened';

    public const EVENT_INQUIRY_SUBMITTED = 'inquiry_submitted';

    public const EVENT_PROPERTY_LINK_VISITED = 'property_link_visited';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'meta' => 'array',
        ];
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }
}
