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
        Schema::create('found_items', function (Blueprint $table) {
    $table->id();
    $table->foreignId('lost_item_id')->constrained()->onDelete('cascade');
    $table->string('item_name');
    $table->string('category')->nullable();
    $table->text('description')->nullable();
    $table->string('found_location')->nullable();
    $table->string('vehicle_number')->nullable();
    $table->string('pelapor_name')->nullable();
    $table->string('photo')->nullable();
    $table->enum('status', ['Available','Claimed'])->default('Available');
    $table->timestamps();
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('found_items');
    }
};
