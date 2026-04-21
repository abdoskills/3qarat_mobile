<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table): void {
            $table->unsignedTinyInteger('client_rating')->nullable()->after('commission_value');
            $table->text('client_feedback')->nullable()->after('client_rating');
            $table->timestamp('client_rated_at')->nullable()->after('client_feedback');
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table): void {
            $table->dropColumn([
                'client_rating',
                'client_feedback',
                'client_rated_at',
            ]);
        });
    }
};
