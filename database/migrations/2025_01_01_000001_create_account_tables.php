<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('email')->unique();
            $t->string('password');
            $t->string('timezone', 64)->default('Asia/Jakarta');
            $t->rememberToken();
            $t->timestamps();
        });

        Schema::create('learning_categories', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('name', 80);
            $t->timestamps();
            $t->unique(['user_id', 'name']);
        });

        Schema::create('user_settings', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $t->string('theme', 10)->default('system');
            // Daily goal indicators (null / false = indikator nonaktif)
            $t->unsignedSmallInteger('daily_minutes_target')->nullable();
            $t->unsignedSmallInteger('daily_sessions_target')->nullable();
            $t->boolean('daily_habits_enabled')->default(false);
            $t->foreignId('daily_activity_category_id')->nullable()->constrained('learning_categories')->nullOnDelete();
            $t->unsignedSmallInteger('daily_activity_count')->nullable();
            $t->unsignedSmallInteger('weekly_minutes_target')->nullable();
            // XP configuration
            $t->unsignedSmallInteger('xp_per_minute')->default(2);
            $t->unsignedSmallInteger('xp_activity_bonus')->default(20);
            // Focus timer defaults
            $t->unsignedSmallInteger('default_focus_minutes')->default(25);
            $t->unsignedSmallInteger('default_break_minutes')->default(5);
            // Notifications
            $t->boolean('notify_schedule')->default(true);
            $t->unsignedSmallInteger('schedule_lead_minutes')->default(15);
            $t->boolean('notify_habits')->default(true);
            $t->time('habit_reminder_time')->default('20:00:00');
            $t->boolean('notify_goals')->default(true);
            $t->unsignedSmallInteger('goal_lead_days')->default(3);
            $t->boolean('notify_daily_goal')->default(true);
            $t->time('daily_goal_reminder_time')->default('18:00:00');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['user_settings', 'learning_categories', 'users'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
