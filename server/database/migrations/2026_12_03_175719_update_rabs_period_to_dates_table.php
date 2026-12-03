<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rabs', function (Blueprint $table) {
            $table->date('period_start')->nullable()->after('name');
            $table->date('period_end')->nullable()->after('period_start');
        });

        Schema::table('rabs', function (Blueprint $table) {
            $table->dropColumn('period');
        });
    }

    public function down(): void
    {
        Schema::table('rabs', function (Blueprint $table) {
            $table->string('period')->nullable()->after('name');
        });

        Schema::table('rabs', function (Blueprint $table) {
            $table->dropColumn(['period_start', 'period_end']);
        });
    }
};
