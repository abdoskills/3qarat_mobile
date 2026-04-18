<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('sales')->after('password');
            $table->string('phone')->nullable()->after('role');
            $table->boolean('is_active')->default(true)->after('phone');
        });

        Schema::table('properties', function (Blueprint $table) {
            $table->string('status')->default('available')->after('description');
        });

        Schema::table('property_images', function (Blueprint $table) {
            $table->unsignedInteger('sort_order')->default(0)->after('image_path');
        });

        Schema::table('leads', function (Blueprint $table) {
            $table->text('client_note')->nullable()->after('client_phone');
            $table->text('sales_note')->nullable()->after('assigned_to');
            $table->timestamp('contacted_at')->nullable()->after('sales_note');
            $table->timestamp('closed_at')->nullable()->after('contacted_at');
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropColumn(['client_note', 'sales_note', 'contacted_at', 'closed_at']);
        });

        Schema::table('property_images', function (Blueprint $table) {
            $table->dropColumn('sort_order');
        });

        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn('status');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'phone', 'is_active']);
        });
    }
};
