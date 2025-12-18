<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('launch_api_id'); // SpaceX API ID
            $table->string('launch_name');
            $table->dateTime('launch_date')->nullable();
            $table->string('rocket_name')->nullable();
            $table->text('image_url')->nullable();
            $table->text('mission_patch')->nullable();
            $table->string('launchpad')->nullable();
            $table->timestamps();
            
            // Prevent duplicate favorites
            $table->unique(['user_id', 'launch_api_id']);
            $table->index('user_id');
            $table->index('launch_api_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('favorites');
    }
};