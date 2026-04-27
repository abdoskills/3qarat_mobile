<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Http\Controllers\Api\PropertyController;
use Database\Factories\UserFactory;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'role', 'phone', 'is_active'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements FilamentUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected static function booted(): void
    {
        static::saved(function (self $user): void {
            if ($user->wasChanged(['name', 'phone', 'email'])) {
                foreach ($user->assignedProperties()->pluck('id') as $propertyId) {
                    PropertyController::flushPropertyCache($propertyId);
                }
            }
        });

        static::deleted(function (self $user): void {
            foreach ($user->assignedProperties()->pluck('id') as $propertyId) {
                PropertyController::flushPropertyCache($propertyId);
            }
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'is_active' => 'boolean',
            'password' => 'hashed',
        ];
    }

    public function assignedProperties(): HasMany
    {
        return $this->hasMany(Property::class, 'sales_id');
    }

    public function assignedLeads(): HasMany
    {
        return $this->hasMany(Lead::class, 'assigned_to');
    }

    public function clientLeads(): HasMany
    {
        return $this->hasMany(Lead::class, 'client_user_id');
    }

    public function isAdmin(): bool
    {
        return in_array($this->role, ['admin', 'super_admin'], true);
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isSales(): bool
    {
        return $this->role === 'sales';
    }

    public function isClient(): bool
    {
        return $this->role === 'client';
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return $panel->getId() === 'admin'
            && $this->is_active
            && $this->isSuperAdmin();
    }
}
