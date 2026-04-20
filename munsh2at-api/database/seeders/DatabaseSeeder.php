<?php

namespace Database\Seeders;

use App\Models\Lead;
use App\Models\Property;
use App\Models\PropertyActivity;
use App\Models\PropertyImage;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        Lead::query()
            ->where('status', 'pending')
            ->update(['status' => Lead::STATUS_NEW]);

        User::query()->updateOrCreate(
            ['email' => 'superadmin@example.com'],
            [
                'name' => 'Super Admin',
                'password' => 'password',
                'role' => 'super_admin',
                'phone' => '+201000000000',
                'is_active' => true,
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Workspace Admin',
                'password' => 'password',
                'role' => 'admin',
                'phone' => '+201000000001',
                'is_active' => true,
            ]
        );

        $salesAgent = User::query()->updateOrCreate(
            ['email' => 'sales@example.com'],
            [
                'name' => 'Sales Agent',
                'password' => 'password',
                'role' => 'sales',
                'phone' => '+201111111111',
                'is_active' => true,
            ]
        );

        $seniorAdvisor = User::query()->updateOrCreate(
            ['email' => 'senior.sales@example.com'],
            [
                'name' => 'Senior Advisor',
                'password' => 'password',
                'role' => 'sales',
                'phone' => '+201222222222',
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
                'sales_id' => $seniorAdvisor->id,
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
            [
                'title' => 'Zed West Apartment',
                'price' => 6400000,
                'location' => 'Sheikh Zayed, Giza',
                'area' => '155 sqm',
                'bedrooms' => 2,
                'bathrooms' => 2,
                'garage' => 1,
                'description' => 'A bright apartment in Zed West with compact luxury finishes and strong rental appeal.',
                'status' => Property::STATUS_AVAILABLE,
                'sales_id' => $seniorAdvisor->id,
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
            [
                'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=800&q=80',
                'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
            ],
        ];

        $propertyRecords = [];

        foreach ($properties as $index => $attributes) {
            $property = Property::query()->updateOrCreate(
                ['title' => $attributes['title']],
                $attributes
            );

            $propertyRecords[$attributes['title']] = $property;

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

        $mahmoudLead = Lead::query()->updateOrCreate(
            [
                'client_phone' => '+20 123 456 7890',
                'property_id' => $propertyRecords['Palm Hills Villa']->id,
            ],
            [
                'client_name' => 'Mahmoud Ahmed',
                'client_note' => 'Looking for a quick viewing appointment.',
                'assigned_to' => $salesAgent->id,
                'status' => Lead::STATUS_NEW,
            ]
        );

        $karimLead = Lead::query()->updateOrCreate(
            [
                'client_phone' => '+20 111 222 3333',
                'property_id' => $propertyRecords['Lake View Residence']->id,
            ],
            [
                'client_name' => 'Karim Adel',
                'client_note' => 'Interested in a viewing this week.',
                'assigned_to' => $seniorAdvisor->id,
                'status' => Lead::STATUS_NEW,
            ]
        );

        if ($karimLead->status !== Lead::STATUS_IN_PROGRESS) {
            $karimLead->update([
                'status' => Lead::STATUS_IN_PROGRESS,
                'sales_note' => 'Client asked for payment plan details and site visit options.',
            ]);
        }

        $nourLead = Lead::query()->updateOrCreate(
            [
                'client_phone' => '+20 100 200 3000',
                'property_id' => $propertyRecords['Mountain View iCity']->id,
            ],
            [
                'client_name' => 'Nour Ali',
                'client_note' => 'Ready to move forward if unit is still available.',
                'assigned_to' => $salesAgent->id,
                'status' => Lead::STATUS_NEW,
            ]
        );

        if ($nourLead->status !== Lead::STATUS_SOLD) {
            $nourLead->update([
                'status' => Lead::STATUS_IN_PROGRESS,
                'sale_amount' => 7800000,
                'commission_rate' => 3,
                'sales_note' => 'Negotiation completed and reservation confirmed.',
            ]);

            $nourLead->update([
                'status' => Lead::STATUS_SOLD,
                'sale_amount' => 7800000,
                'commission_rate' => 3,
            ]);
        }

        $monaLead = Lead::query()->updateOrCreate(
            [
                'client_phone' => '+20 122 333 4444',
                'property_id' => $propertyRecords['Zed West Apartment']->id,
            ],
            [
                'client_name' => 'Mona Fares',
                'client_note' => 'Comparing with another compound before deciding.',
                'assigned_to' => $seniorAdvisor->id,
                'status' => Lead::STATUS_NEW,
            ]
        );

        if ($monaLead->status !== Lead::STATUS_LOST) {
            $monaLead->update([
                'status' => Lead::STATUS_IN_PROGRESS,
                'sales_note' => 'Initial interest was strong but timing became uncertain.',
            ]);

            $monaLead->update([
                'status' => Lead::STATUS_LOST,
                'sales_note' => 'Client postponed purchase and moved to another option.',
            ]);
        }

        $activities = [
            [
                'property_id' => $propertyRecords['Palm Hills Villa']->id,
                'event_type' => PropertyActivity::EVENT_PROPERTY_LINK_VISITED,
                'visitor_name' => 'Website guest',
                'visitor_phone' => null,
                'meta' => ['source' => 'property-card'],
            ],
            [
                'property_id' => $propertyRecords['Palm Hills Villa']->id,
                'event_type' => PropertyActivity::EVENT_PROPERTY_VIEWED,
                'visitor_name' => 'Website guest',
                'visitor_phone' => null,
                'meta' => ['source' => 'property-page'],
            ],
            [
                'property_id' => $propertyRecords['Lake View Residence']->id,
                'event_type' => PropertyActivity::EVENT_INQUIRY_OPENED,
                'visitor_name' => 'Karim Adel',
                'visitor_phone' => '+20 111 222 3333',
                'meta' => ['source' => 'lead-form-button'],
            ],
            [
                'property_id' => $propertyRecords['Mountain View iCity']->id,
                'event_type' => PropertyActivity::EVENT_INQUIRY_SUBMITTED,
                'visitor_name' => 'Nour Ali',
                'visitor_phone' => '+20 100 200 3000',
                'meta' => ['source' => 'lead-form'],
            ],
        ];

        if (Schema::hasTable('property_activities')) {
            foreach ($activities as $activity) {
                PropertyActivity::query()->updateOrCreate(
                    [
                        'property_id' => $activity['property_id'],
                        'event_type' => $activity['event_type'],
                        'visitor_name' => $activity['visitor_name'],
                    ],
                    [
                        'visitor_phone' => $activity['visitor_phone'],
                        'meta' => $activity['meta'],
                    ]
                );
            }
        }
    }
}
