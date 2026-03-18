<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('lost_items', function (Blueprint $table) {
            $table->string('cs_input_name')->nullable()->after('found_location');
        });

        Schema::table('found_items', function (Blueprint $table) {
            $table->string('cs_input_name')->nullable()->after('found_location');
        });
    }

    public function down(): void
    {
        Schema::table('lost_items', function (Blueprint $table) {
            $table->dropColumn('cs_input_name');
        });

        Schema::table('found_items', function (Blueprint $table) {
            $table->dropColumn('cs_input_name');
        });
    }
};
