<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PropertyResource;
use App\Models\Property;
use Illuminate\Support\Facades\Cache;

class PropertyController extends Controller
{
    private const INDEX_CACHE_KEY = 'api.properties.index';
    private const SHOW_CACHE_PREFIX = 'api.properties.show.';
    private const CACHE_TTL_SECONDS = 300;

    public function index()
    {
        $properties = Cache::remember(
            self::INDEX_CACHE_KEY,
            now()->addSeconds(self::CACHE_TTL_SECONDS),
            fn () => Property::query()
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
                ])
                ->latest()
                ->get()
        );

        return PropertyResource::collection($properties);
    }

    public function show($id)
    {
        $property = Cache::remember(
            self::SHOW_CACHE_PREFIX . $id,
            now()->addSeconds(self::CACHE_TTL_SECONDS),
            fn () => Property::query()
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
                ])
                ->findOrFail($id)
        );

        return new PropertyResource($property);
    }

    public static function flushPropertyCache(?int $propertyId = null): void
    {
        Cache::forget(self::INDEX_CACHE_KEY);

        if ($propertyId !== null) {
            Cache::forget(self::SHOW_CACHE_PREFIX . $propertyId);
        }
    }
}
