<?php

namespace Database\Seeders;

use App\Models\Lead;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin',
                'password' => 'password',
                'role' => 'admin',
                'phone' => '+201000000000',
                'is_active' => true,
            ]
        );

        $salesAgent = User::query()->firstOrCreate(
            ['email' => 'sales@example.com'],
            [
                'name' => 'Sales Agent',
                'password' => 'password',
                'role' => 'sales',
                'phone' => '+201111111111',
                'is_active' => true,
            ]
        );

        $properties = [
            [
                'title' => 'Palm Hills Villa',
                'price' => 12000000,
                'location' => '6th of October, Cairo',
                'area' => '420 sqm',
                'bedrooms' => 5,
                'bathrooms' => 4,
                'garage' => 2,
                'description' => 'A luxury villa in Palm Hills with modern architecture and a spacious garden.',
                'status' => Property::STATUS_AVAILABLE,
                'sales_id' => $salesAgent->id,
            ],
            [
                'title' => 'Lake View Residence',
                'price' => 9500000,
                'location' => 'New Cairo, Cairo',
                'area' => '210 sqm',
                'bedrooms' => 3,
                'bathrooms' => 2,
                'garage' => 1,
                'description' => 'Modern apartment with a stunning lake view and premium amenities.',
                'status' => Property::STATUS_AVAILABLE,
                'sales_id' => $salesAgent->id,
            ],
            [
                'title' => 'Mountain View iCity',
                'price' => 7800000,
                'location' => 'New Cairo, Cairo',
                'area' => '180 sqm',
                'bedrooms' => 3,
                'bathrooms' => 2,
                'garage' => 1,
                'description' => 'A cozy apartment in Mountain View iCity with access to green parks and pools.',
                'status' => Property::STATUS_AVAILABLE,
                'sales_id' => $salesAgent->id,
            ],
        ];

        $demoImages = [
            [
                'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
                'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80',
                'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80',
                'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80',
                'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80',
            ],
        ];

        foreach ($properties as $index => $attributes) {
            $property = Property::query()->updateOrCreate(
                ['title' => $attributes['title']],
                $attributes
            );

            foreach ($demoImages[$index] as $imageIndex => $image) {
                PropertyImage::query()->updateOrCreate(
                    [
                        'property_id' => $property->id,
                        'sort_order' => $imageIndex,
                    ],
                    [
                        'image_path' => $image,
                    ]
                );
            }
        }

        Lead::query()->updateOrCreate(
            [
                'client_phone' => '+20 123 456 7890',
                'property_id' => 1,
            ],
            [
                'client_name' => 'Mahmoud Ahmed',
                'client_note' => 'Looking for a quick viewing appointment.',
                'assigned_to' => $salesAgent->id,
                'status' => Lead::STATUS_NEW,
            ]
        );
    }
}
