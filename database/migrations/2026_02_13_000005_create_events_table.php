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
        if (!Schema::hasTable('event_categories')) {
            Schema::create('event_categories', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('slug')->unique();
                $table->string('color', 7)->default('#6366f1');
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('events')) {
            Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');
            $table->longText('content')->nullable();
            $table->foreignId('category_id')->nullable()->constrained('event_categories');
            $table->enum('event_type', ['webinar', 'workshop', 'conference', 'meetup', 'other'])->default('other');
            $table->enum('location_type', ['virtual', 'in_person', 'hybrid'])->default('virtual');
            $table->string('location')->nullable();
            $table->string('virtual_link')->nullable();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->string('timezone')->default('UTC');
            $table->string('registration_link')->nullable();
            $table->integer('max_attendees')->nullable();
            $table->integer('registered_count')->default(0);
            $table->string('featured_image')->nullable();
            $table->enum('status', ['draft', 'published', 'cancelled', 'completed'])->default('draft');
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_recurring')->default(false);
            $table->enum('recurrence_pattern', ['daily', 'weekly', 'monthly'])->nullable();
            $table->foreignId('parent_event_id')->nullable()->constrained('events');
            $table->timestamps();

            $table->index(['status', 'starts_at']);
            $table->index('is_featured');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('events');
        Schema::dropIfExists('event_categories');
    }
};
