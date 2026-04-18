<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class PropertyApiPerformanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_property_list_response_is_cached_and_invalidated_when_property_changes(): void
    {
        Cache::flush();

        $sales = User::factory()->create([
            'role' => 'sales',
            'phone' => '+201111111111',
        ]);

        $property = Property::create([
            'title' => 'Cache Test Property',
            'price' => 2500000,
            'location' => 'New Cairo',
            'area' => '180 sqm',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'garage' => 1,
            'description' => 'Initial description',
            'status' => Property::STATUS_AVAILABLE,
            'sales_id' => $sales->id,
        ]);

        PropertyImage::create([
            'property_id' => $property->id,
            'image_path' => 'https://example.com/image-1.jpg',
            'sort_order' => 0,
        ]);

        $this->getJson('/api/properties')
            ->assertOk()
            ->assertJsonPath('0.title', 'Cache Test Property');

        $this->assertNotNull(Cache::get('api.properties.index'));
        $this->assertNull(Cache::get('api.properties.show.' . $property->id));

        $property->update(['title' => 'Updated Cache Test Property']);

        $this->assertNull(Cache::get('api.properties.index'));
        $this->assertNull(Cache::get('api.properties.show.' . $property->id));

        $this->getJson('/api/properties')
            ->assertOk()
            ->assertJsonPath('0.title', 'Updated Cache Test Property');
    }

    public function test_property_detail_cache_is_invalidated_when_sales_contact_changes(): void
    {
        Cache::flush();

        $sales = User::factory()->create([
            'name' => 'First Sales',
            'email' => 'sales1@example.com',
            'role' => 'sales',
            'phone' => '+201111111111',
        ]);

        $property = Property::create([
            'title' => 'Detail Cache Property',
            'price' => 3200000,
            'location' => 'Sheikh Zayed',
            'status' => Property::STATUS_AVAILABLE,
            'sales_id' => $sales->id,
        ]);

        $this->getJson('/api/properties/' . $property->id)
            ->assertOk()
            ->assertJsonPath('sales_contact.name', 'First Sales');

        $this->assertNotNull(Cache::get('api.properties.show.' . $property->id));

        $sales->update(['name' => 'Updated Sales']);

        $this->assertNull(Cache::get('api.properties.show.' . $property->id));

        $this->getJson('/api/properties/' . $property->id)
            ->assertOk()
            ->assertJsonPath('sales_contact.name', 'Updated Sales');
    }
}
