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
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('file_path');
            $table->string('file_name');
            $table->string('file_type', 50); // image, document, video, audio, other
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('file_size');
            $table->unsignedInteger('width')->nullable(); // for images/videos
            $table->unsignedInteger('height')->nullable(); // for images/videos
            $table->string('duration')->nullable(); // for videos/audio (format: HH:MM:SS)
            $table->foreignId('category_id')->nullable()->constrained('media_categories')->nullOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->cascadeOnDelete();
            $table->string('alt_text')->nullable();
            $table->json('metadata')->nullable(); // additional metadata like author, copyright, etc.
            $table->boolean('is_public')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->string('disk', 50)->default('public');
            $table->timestamps();

            $table->index(['file_type', 'category_id']);
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
