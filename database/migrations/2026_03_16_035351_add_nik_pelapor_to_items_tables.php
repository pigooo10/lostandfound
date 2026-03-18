<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('lost_items', function (Blueprint $table) {
            $table->string('nik_pelapor')->nullable()->after('pelapor_name');
        });

        Schema::table('found_items', function (Blueprint $table) {
            $table->string('nik_pelapor')->nullable()->after('pelapor_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lost_items', function (Blueprint $table) {
            $table->dropColumn('nik_pelapor');
        });

        Schema::table('found_items', function (Blueprint $table) {
            $table->dropColumn('nik_pelapor');
        });
    }
};
