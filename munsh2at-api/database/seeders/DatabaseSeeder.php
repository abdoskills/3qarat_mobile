<?php

namespace Database\Seeders;

use App\Models\Lead;
use App\Models\LeadAudit;
use App\Models\Property;
use App\Models\PropertyActivity;
use App\Models\PropertyImage;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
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

        $sales = User::query()->updateOrCreate(
            ['email' => 'sales@example.com'],
            [
                'name' => 'Sales Agent',
                'password' => 'password',
                'role' => 'sales',
                'phone' => '+201000000002',
                'is_active' => true,
            ]
        );

        $client = User::query()->updateOrCreate(
            ['email' => 'client@example.com'],
            [
                'name' => 'Client Demo',
                'password' => 'password',
                'role' => 'client',
                'phone' => '+201000000003',
                'is_active' => true,
            ]
        );

        PropertyActivity::query()->delete();
        LeadAudit::query()->delete();
        Lead::query()->delete();
        PropertyImage::query()->delete();
        Property::query()->delete();

        if (DB::getSchemaBuilder()->hasTable('notifications')) {
            DB::table('notifications')->delete();
        }

        if (DB::getSchemaBuilder()->hasTable('personal_access_tokens')) {
            DB::table('personal_access_tokens')->delete();
        }

        User::query()
            ->whereNotIn('email', [
                'superadmin@example.com',
                'admin@example.com',
                'sales@example.com',
                'client@example.com',
            ])
            ->delete();

        $properties = [
            [
                'title' => 'شقة فاخرة في التجمع الخامس',
                'price' => 3850000,
                'location' => 'القاهرة الجديدة',
                'area' => '210 م',
                'bedrooms' => 3,
                'bathrooms' => 2,
                'garage' => 1,
                'description' => 'شقة تشطيب كامل قريبة من الخدمات والمدارس.',
                'status' => 'available',
                'commission_percentage' => 2.50,
            ],
            [
                'title' => 'فيلا مودرن في الشيخ زايد',
                'price' => 12250000,
                'location' => 'الشيخ زايد',
                'area' => '480 م',
                'bedrooms' => 5,
                'bathrooms' => 4,
                'garage' => 2,
                'description' => 'فيلا مستقلة بحديقة خاصة وموقع مميز.',
                'status' => 'available',
                'commission_percentage' => 2.00,
            ],
            [
                'title' => 'شقة للبيع في سموحة',
                'price' => 2650000,
                'location' => 'الإسكندرية',
                'area' => '170 م',
                'bedrooms' => 3,
                'bathrooms' => 2,
                'garage' => 1,
                'description' => 'شقة بإطلالة مفتوحة وقريبة من المحور.',
                'status' => 'available',
                'commission_percentage' => 3.00,
            ],
        ];

        $createdProperties = collect($properties)->map(function (array $payload) use ($sales) {
            return Property::query()->create([
                ...$payload,
                'sales_id' => $sales->id,
            ]);
        });

        $propertyImages = [
            [
                'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1400',
                'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1400',
                'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1400',
            ],
            [
                'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1400',
                'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=1400',
                'https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=1400',
            ],
            [
                'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?w=1400',
                'https://images.unsplash.com/photo-1600047509782-20d39509f26d?w=1400',
                'https://images.unsplash.com/photo-1600047509358-9dc75507daeb?w=1400',
            ],
        ];

        foreach ($createdProperties as $index => $property) {
            foreach (($propertyImages[$index] ?? []) as $imageIndex => $imageUrl) {
                PropertyImage::query()->create([
                    'property_id' => $property->id,
                    'image_path' => $imageUrl,
                    'sort_order' => $imageIndex,
                ]);
            }
        }

        $newLead = Lead::query()->create([
            'client_name' => 'أحمد خالد',
            'client_phone' => '+201111111111',
            'client_user_id' => $client->id,
            'property_id' => $createdProperties[0]->id,
            'assigned_to' => $sales->id,
            'status' => Lead::STATUS_NEW,
            'client_note' => 'مهتم بالمعاينة نهاية الأسبوع',
        ]);

        $inProgressLead = Lead::query()->create([
            'client_name' => 'سارة محمد',
            'client_phone' => '+201122222222',
            'property_id' => $createdProperties[1]->id,
            'assigned_to' => $sales->id,
            'status' => Lead::STATUS_NEW,
            'sales_note' => 'طلبت تفاصيل التمويل البنكي',
        ]);

        $inProgressLead->update([
            'status' => Lead::STATUS_IN_PROGRESS,
        ]);

        $soldLead = Lead::query()->create([
            'client_name' => 'محمد علي',
            'client_phone' => '+201133333333',
            'property_id' => $createdProperties[2]->id,
            'assigned_to' => $sales->id,
            'status' => Lead::STATUS_NEW,
        ]);

        $soldLead->update([
            'status' => Lead::STATUS_IN_PROGRESS,
        ]);

        $soldLead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 2600000,
            'commission_rate' => 3,
            'client_rating' => 5,
            'client_feedback' => 'خدمة ممتازة وسريعة.',
            'client_rated_at' => now()->subDays(1),
        ]);

        PropertyActivity::query()->create([
            'property_id' => $createdProperties[0]->id,
            'event_type' => 'property_viewed',
            'visitor_name' => 'أحمد خالد',
            'visitor_phone' => '+201111111111',
            'meta' => ['source' => 'mobile'],
            'created_at' => now()->subHours(8),
            'updated_at' => now()->subHours(8),
        ]);

        PropertyActivity::query()->create([
            'property_id' => $createdProperties[0]->id,
            'event_type' => 'inquiry_submitted',
            'visitor_name' => 'أحمد خالد',
            'visitor_phone' => '+201111111111',
            'meta' => ['source' => 'mobile'],
            'created_at' => now()->subHours(7),
            'updated_at' => now()->subHours(7),
        ]);

        PropertyActivity::query()->create([
            'property_id' => $createdProperties[1]->id,
            'event_type' => 'property_link_visited',
            'visitor_name' => 'سارة محمد',
            'visitor_phone' => '+201122222222',
            'meta' => ['source' => 'share-link'],
            'created_at' => now()->subHours(3),
            'updated_at' => now()->subHours(3),
        ]);
    }
}
