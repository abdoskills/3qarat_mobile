<?php

namespace App\Providers;

use App\Models\Lead;
use App\Models\Property;
use App\Policies\LeadPolicy;
use App\Policies\PropertyPolicy;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        JsonResource::withoutWrapping();
        Gate::policy(Lead::class, LeadPolicy::class);
        Gate::policy(Property::class, PropertyPolicy::class);
    }
}
