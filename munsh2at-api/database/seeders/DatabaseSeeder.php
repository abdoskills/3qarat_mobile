<?php

namespace Database\Seeders;

use App\Models\Lead;
use App\Models\Property;
use App\Models\PropertyActivity;
use App\Models\PropertyImage;
use App\Models\User;
use Illuminate\Database\Seeder;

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

        User::query()
            ->whereIn('email', [
                'sales@example.com',
                'senior.sales@example.com',
            ])
            ->delete();

        $demoTitles = [
            'Palm Hills Villa',
            'Lake View Residence',
            'Mountain View iCity',
            'Zed West Apartment',
        ];

        $demoPropertyIds = Property::query()
            ->whereIn('title', $demoTitles)
            ->pluck('id');

        if ($demoPropertyIds->isNotEmpty()) {
            PropertyActivity::query()->whereIn('property_id', $demoPropertyIds)->delete();
            PropertyImage::query()->whereIn('property_id', $demoPropertyIds)->delete();
            Lead::query()->whereIn('property_id', $demoPropertyIds)->delete();
            Property::query()->whereIn('id', $demoPropertyIds)->delete();
        }
    }
}
