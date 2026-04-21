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
            ])
            ->delete();
    }
}
