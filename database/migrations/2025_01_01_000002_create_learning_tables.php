<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('goals', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('type', 10)->default('learning'); // learning | personal
            $t->string('name', 150);
            $t->text('description')->nullable();
            $t->string('category', 80)->nullable();
            $t->unsignedInteger('target_value');
            $t->unsignedInteger('current_value')->default(0);
            $t->string('unit', 40)->default('materi');
            $t->string('auto_source', 12)->default('manual'); // manual | activities | minutes
            $t->date('start_date');
            $t->date('deadline')->nullable();
            $t->string('status', 12)->default('not_started'); // not_started | in_progress | completed
            $t->timestamp('completed_at')->nullable();
            $t->timestamps();
            $t->softDeletes();
            $t->index(['user_id', 'status']);
        });

        Schema::create('goal_milestones', function (Blueprint $t) {
            $t->id();
            $t->foreignId('goal_id')->constrained()->cascadeOnDelete();
            $t->string('title', 150);
            $t->boolean('is_done')->default(false);
            $t->timestamp('done_at')->nullable();
            $t->timestamps();
        });

        Schema::create('goal_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('goal_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->integer('delta');
            $t->unsignedInteger('value_after');
            $t->string('source_type', 12)->default('manual'); // manual | auto
            $t->string('note', 200)->nullable();
            $t->timestamps();
            $t->index(['goal_id', 'source_type']);
        });

        Schema::create('learning_activities', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('category_id')->constrained('learning_categories')->restrictOnDelete();
            $t->foreignId('goal_id')->nullable()->constrained()->nullOnDelete();
            $t->string('title', 150);
            $t->text('description')->nullable();
            $t->string('topic', 150)->nullable();
            $t->unsignedSmallInteger('duration_minutes')->default(0);
            $t->date('activity_date');
            $t->string('status', 12)->default('planned'); // planned | in_progress | completed
            $t->timestamp('completed_at')->nullable();
            $t->timestamps();
            $t->softDeletes();
            $t->index(['user_id', 'activity_date']);
        });

        Schema::create('habits', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('name', 120);
            $t->text('description')->nullable();
            $t->string('category', 80)->nullable();
            $t->string('frequency', 10)->default('daily'); // daily | weekly | days
            $t->unsignedTinyInteger('weekly_target')->nullable(); // untuk frequency=weekly
            $t->json('days')->nullable();                          // ISO 1=Senin..7=Minggu, untuk frequency=days
            $t->unsignedInteger('target_value')->default(1);       // mis. 20 (halaman)
            $t->string('target_unit', 30)->nullable();
            $t->time('reminder_time')->nullable();
            $t->date('start_date');
            $t->timestamps();
            $t->softDeletes();
            $t->index('user_id');
        });

        Schema::create('habit_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('habit_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->date('log_date');
            $t->unsignedInteger('value')->default(1);
            $t->timestamps();
            $t->unique(['habit_id', 'log_date']);
            $t->index(['user_id', 'log_date']);
        });
    }

    public function down(): void
    {
        foreach (['habit_logs', 'habits', 'learning_activities', 'goal_logs', 'goal_milestones', 'goals'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
