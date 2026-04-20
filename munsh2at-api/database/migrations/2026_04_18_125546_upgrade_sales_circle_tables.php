<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            if (! Schema::hasColumn('properties', 'status')) {
                $table->string('status')->default('available');
            }

            if (! Schema::hasColumn('properties', 'commission_percentage')) {
                $table->decimal('commission_percentage', 5, 2)->default(5.00);
            }
        });

        if (Schema::hasColumn('leads', 'status')) {
            Schema::table('leads', function (Blueprint $table) {
                $table->string('status')->default('new')->change();
            });
        }
    }

    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            if (Schema::hasColumn('properties', 'commission_percentage')) {
                $table->dropColumn('commission_percentage');
            }
        });
    }
};
