<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->decimal('sale_amount', 15, 2)->nullable()->after('status');
            $table->decimal('commission_rate', 5, 2)->nullable()->after('sale_amount');
            $table->decimal('commission_value', 15, 2)->nullable()->after('commission_rate');
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropColumn(['sale_amount', 'commission_rate', 'commission_value']);
        });
    }
};
