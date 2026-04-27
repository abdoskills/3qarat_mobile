<?php

namespace App\Models;

use App\Notifications\PropertySoldNotification;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Validation\ValidationException;

class Lead extends Model
{
    public const STATUS_NEW = 'new';

    public const STATUS_IN_PROGRESS = 'in_progress';

    public const STATUS_SOLD = 'sold';

    public const STATUS_LOST = 'lost';

    protected const ALLOWED_STATUS_TRANSITIONS = [
        self::STATUS_NEW => [self::STATUS_IN_PROGRESS, self::STATUS_LOST],
        self::STATUS_IN_PROGRESS => [self::STATUS_SOLD, self::STATUS_LOST],
        self::STATUS_LOST => [self::STATUS_IN_PROGRESS],
        self::STATUS_SOLD => [],
    ];

    protected $guarded = [];

    protected array $auditOriginal = [];

    protected function casts(): array
    {
        return [
            'contacted_at' => 'datetime',
            'closed_at' => 'datetime',
            'client_rated_at' => 'datetime',
            'sale_amount' => 'decimal:2',
            'commission_rate' => 'decimal:2',
            'commission_value' => 'decimal:2',
        ];
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function assignedSales(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function clientUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'client_user_id');
    }

    public function audits(): HasMany
    {
        return $this->hasMany(LeadAudit::class)->latest();
    }

    public function syncFinancials(): void
    {
        if ($this->sale_amount === null || $this->commission_rate === null) {
            $this->commission_value = null;

            return;
        }

        $this->commission_value = round(((float) $this->sale_amount * (float) $this->commission_rate) / 100, 2);
    }

    public function validateLifecycleRules(): void
    {
        $this->validateInitialStatus();
        $this->validateStatusTransition();
        $this->validateSoldRequirements();
        $this->validateUniqueSoldLeadPerProperty();
    }

    protected function validateInitialStatus(): void
    {
        if ($this->exists || $this->status === self::STATUS_NEW) {
            return;
        }

        throw ValidationException::withMessages([
            'status' => 'New leads must start with the "new" status.',
        ]);
    }

    protected function validateStatusTransition(): void
    {
        if (! $this->exists || ! $this->isDirty('status')) {
            return;
        }

        $originalStatus = $this->getOriginal('status');
        $allowedTransitions = self::ALLOWED_STATUS_TRANSITIONS[$originalStatus] ?? [];

        if (in_array($this->status, $allowedTransitions, true)) {
            return;
        }

        throw ValidationException::withMessages([
            'status' => "The lead cannot move from {$originalStatus} to {$this->status}.",
        ]);
    }

    protected function validateSoldRequirements(): void
    {
        if ($this->status !== self::STATUS_SOLD) {
            return;
        }

        $errors = [];

        if ((float) $this->sale_amount <= 0) {
            $errors['sale_amount'] = 'A sold lead must include a valid sale amount.';
        }

        if ($this->commission_rate === null || (float) $this->commission_rate < 0 || (float) $this->commission_rate > 100) {
            $errors['commission_rate'] = 'A sold lead must include a commission rate between 0 and 100.';
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }
    }

    protected function validateUniqueSoldLeadPerProperty(): void
    {
        if ($this->status !== self::STATUS_SOLD || ! $this->property_id) {
            return;
        }

        $existingSoldLead = self::query()
            ->where('property_id', $this->property_id)
            ->where('status', self::STATUS_SOLD)
            ->whereKeyNot($this->getKey())
            ->exists();

        if ($existingSoldLead) {
            throw ValidationException::withMessages([
                'status' => 'This property already has a sold lead, so it cannot be sold twice.',
            ]);
        }
    }

    protected static function booted()
    {
        static::updating(function (self $lead) {
            $lead->auditOriginal = $lead->getOriginal();
        });

        static::saving(function (self $lead) {
            $lead->validateLifecycleRules();
            $lead->syncFinancials();
        });

        static::created(function (self $lead) {
            $lead->recordAudit('created', null, $lead->status, [
                'status' => $lead->status,
                'assigned_to' => $lead->assigned_to,
                'property_id' => $lead->property_id,
            ]);
        });

        static::updated(function (self $lead) {
            $lead->recordUpdateAudit();

            if (! $lead->isDirty('status') || ! $lead->property) {
                return;
            }

            if ($lead->status === self::STATUS_SOLD) {
                $lead->property->update(['status' => Property::STATUS_SOLD_OUT]);
                $lead->updateQuietly(['closed_at' => $lead->closed_at ?? now()]);
                $lead->loadMissing(['property', 'assignedSales']);

                User::query()
                    ->where('role', 'admin')
                    ->where('is_active', true)
                    ->get()
                    ->each(fn (User $admin) => $admin->notify(new PropertySoldNotification($lead)));

                return;
            }

            if ($lead->getOriginal('status') === self::STATUS_SOLD) {
                $lead->property->update(['status' => Property::STATUS_AVAILABLE]);
            }

            if ($lead->status === self::STATUS_IN_PROGRESS && ! $lead->contacted_at) {
                $lead->updateQuietly(['contacted_at' => now()]);
            }

            if ($lead->status === self::STATUS_LOST) {
                $lead->updateQuietly(['closed_at' => $lead->closed_at ?? now()]);
            } elseif ($lead->closed_at) {
                $lead->updateQuietly(['closed_at' => null]);
            }
        });
    }

    protected function recordUpdateAudit(): void
    {
        $trackedChanges = collect($this->getChanges())
            ->only([
                'status',
                'assigned_to',
                'property_id',
                'sale_amount',
                'commission_rate',
                'commission_value',
                'sales_note',
                'client_note',
                'client_rating',
                'client_feedback',
                'client_rated_at',
                'contacted_at',
                'closed_at',
            ])
            ->mapWithKeys(function ($newValue, string $key): array {
                return [
                    $key => [
                        'old' => $this->auditOriginal[$key] ?? null,
                        'new' => $newValue,
                    ],
                ];
            })
            ->all();

        if ($trackedChanges === []) {
            return;
        }

        $this->recordAudit(
            event: array_key_exists('status', $trackedChanges) ? 'status_changed' : 'updated',
            fromStatus: $this->auditOriginal['status'] ?? null,
            toStatus: $this->status,
            changes: $trackedChanges,
        );
    }

    protected function recordAudit(string $event, ?string $fromStatus, ?string $toStatus, array $changes): void
    {
        $this->audits()->create([
            'actor_id' => auth()->id(),
            'event' => $event,
            'from_status' => $fromStatus,
            'to_status' => $toStatus,
            'changes' => $changes,
        ]);
    }
}
