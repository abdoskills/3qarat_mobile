<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PropertyResource;
use App\Models\Property;
use Illuminate\Support\Facades\Cache;

class PropertyController extends Controller
{
    private const INDEX_CACHE_KEY = 'api.properties.index.v2';

    private const SHOW_CACHE_PREFIX = 'api.properties.show.v2.';

    private const CACHE_TTL_SECONDS = 300;

    public function index()
    {
        $payload = Cache::remember(
            self::INDEX_CACHE_KEY,
            now()->addSeconds(self::CACHE_TTL_SECONDS),
            function (): array {
                $properties = Property::query()
                    ->select([
                        'id',
                        'title',
                        'price',
                        'location',
                        'area',
                        'bedrooms',
                        'bathrooms',
                        'garage',
                        'description',
                        'status',
                        'sales_id',
                        'created_at',
                    ])
                    ->with([
                        'images:id,property_id,image_path,sort_order',
                        'sales:id,name,phone,email',
                        'soldLead' => fn ($query) => $query->select([
                            'leads.id',
                            'leads.property_id',
                            'leads.client_name',
                            'leads.client_rating',
                            'leads.client_feedback',
                            'leads.client_rated_at',
                            'leads.status',
                        ]),
                    ])
                    ->latest()
                    ->get();

                return PropertyResource::collection($properties)->resolve();
            }
        );

        return response()->json($payload);
    }

    public function show($id)
    {
        $payload = Cache::remember(
            self::SHOW_CACHE_PREFIX.$id,
            now()->addSeconds(self::CACHE_TTL_SECONDS),
            function () use ($id): array {
                $property = Property::query()
                    ->select([
                        'id',
                        'title',
                        'price',
                        'location',
                        'area',
                        'bedrooms',
                        'bathrooms',
                        'garage',
                        'description',
                        'status',
                        'sales_id',
                        'created_at',
                    ])
                    ->with([
                        'images:id,property_id,image_path,sort_order',
                        'sales:id,name,phone,email',
                        'soldLead' => fn ($query) => $query->select([
                            'leads.id',
                            'leads.property_id',
                            'leads.client_name',
                            'leads.client_rating',
                            'leads.client_feedback',
                            'leads.client_rated_at',
                            'leads.status',
                        ]),
                    ])
                    ->findOrFail($id);

                return (new PropertyResource($property))->resolve();
            }
        );

        return response()->json($payload);
    }

    public static function flushPropertyCache(?int $propertyId = null): void
    {
        Cache::forget(self::INDEX_CACHE_KEY);

        if ($propertyId !== null) {
            Cache::forget(self::SHOW_CACHE_PREFIX.$propertyId);
        }
    }
    /**
     * Remove the specified property from storage.
     */
    public function destroy($id)
    {
        $property = Property::findOrFail($id);
        $property->delete();
        self::flushPropertyCache($id);
        return response()->json(['message' => 'Property deleted successfully.']);
    }
}
