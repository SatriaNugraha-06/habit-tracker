<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('study_schedules', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('goal_id')->nullable()->constrained()->nullOnDelete();
            $t->string('title', 150);
            $t->string('topic', 150)->nullable();
            $t->date('schedule_date');
            $t->time('start_time');
            $t->time('end_time');
            $t->string('status', 10)->default('upcoming'); // upcoming | completed | missed
            $t->timestamps();
            $t->index(['user_id', 'schedule_date']);
        });

        Schema::create('focus_sessions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('activity_id')->nullable()->constrained('learning_activities')->nullOnDelete();
            $t->foreignId('category_id')->nullable()->constrained('learning_categories')->nullOnDelete();
            $t->string('title', 150);
            $t->unsignedInteger('planned_seconds');
            $t->unsignedInteger('break_seconds')->default(300);
            $t->string('status', 10)->default('running'); // running | paused | completed | cancelled
            $t->timestamp('started_at');
            $t->timestamp('last_resumed_at')->nullable();
            $t->unsignedInteger('accumulated_seconds')->default(0);
            $t->timestamp('ended_at')->nullable();
            $t->unsignedInteger('actual_seconds')->nullable();
            $t->date('session_date')->nullable(); // tanggal lokal pengguna saat sesi selesai
            $t->text('notes')->nullable();
            $t->unsignedInteger('xp_earned')->default(0);
            $t->timestamps();
            $t->index(['user_id', 'status']);
            $t->index(['user_id', 'session_date']);
        });

        Schema::create('learning_notes', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('focus_session_id')->nullable()->constrained('focus_sessions')->nullOnDelete();
            $t->string('type', 10)->default('personal'); // personal | session
            $t->string('title', 150);
            $t->text('body');
            $t->string('category', 80)->nullable();
            $t->date('note_date');
            $t->timestamps();
            $t->softDeletes();
            $t->index(['user_id', 'note_date']);
        });

        Schema::create('xp_transactions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->integer('amount');
            $t->string('reason', 40);       // focus_duration | activity_completed
            $t->string('source_type', 40);  // focus_session | learning_activity
            $t->unsignedBigInteger('source_id');
            $t->string('description', 200)->nullable();
            $t->unsignedSmallInteger('level_before');
            $t->unsignedSmallInteger('level_after');
            $t->timestamp('occurred_at');
            $t->timestamps();
            // Idempotensi: satu sumber hanya boleh memberi XP satu kali per alasan.
            $t->unique(['user_id', 'source_type', 'source_id', 'reason'], 'xp_idempotency_unique');
        });

        Schema::create('notifications', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('type', 20); // schedule | habit | goal | daily_goal
            $t->string('title', 150);
            $t->string('body', 255)->nullable();
            $t->string('link', 120)->nullable();
            $t->string('dedupe_key', 120);
            $t->timestamp('remind_at');
            $t->timestamp('read_at')->nullable();
            $t->timestamp('snoozed_until')->nullable();
            $t->timestamps();
            $t->unique(['user_id', 'dedupe_key']);
            $t->index(['user_id', 'read_at']);
        });
    }

    public function down(): void
    {
        foreach (['notifications', 'xp_transactions', 'learning_notes', 'focus_sessions', 'study_schedules'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
