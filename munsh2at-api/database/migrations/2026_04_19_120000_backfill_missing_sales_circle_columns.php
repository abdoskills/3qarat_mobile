<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'role')) {
                $table->string('role')->default('sales')->after('password');
            }

            if (! Schema::hasColumn('users', 'phone')) {
                $table->string('phone')->nullable()->after('role');
            }

            if (! Schema::hasColumn('users', 'is_active')) {
                $table->boolean('is_active')->default(true)->after('phone');
            }
        });

        Schema::table('properties', function (Blueprint $table) {
            if (! Schema::hasColumn('properties', 'status')) {
                $table->string('status')->default('available')->after('description');
            }
        });

        Schema::table('property_images', function (Blueprint $table) {
            if (! Schema::hasColumn('property_images', 'sort_order')) {
                $table->unsignedInteger('sort_order')->default(0)->after('image_path');
            }
        });

        Schema::table('leads', function (Blueprint $table) {
            if (! Schema::hasColumn('leads', 'client_note')) {
                $table->text('client_note')->nullable()->after('client_phone');
            }

            if (! Schema::hasColumn('leads', 'sales_note')) {
                $table->text('sales_note')->nullable()->after('assigned_to');
            }

            if (! Schema::hasColumn('leads', 'contacted_at')) {
                $table->timestamp('contacted_at')->nullable()->after('sales_note');
            }

            if (! Schema::hasColumn('leads', 'closed_at')) {
                $table->timestamp('closed_at')->nullable()->after('contacted_at');
            }
        });
    }

    public function down(): void
    {
        // Intentionally left empty: this migration repairs drift in existing environments.
    }
};
