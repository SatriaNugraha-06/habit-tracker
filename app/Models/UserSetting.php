<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserSetting extends Model
{
    protected $fillable = [
        'user_id', 'theme', 'daily_minutes_target', 'daily_sessions_target', 'daily_habits_enabled',
        'daily_activity_category_id', 'daily_activity_count', 'weekly_minutes_target',
        'xp_per_minute', 'xp_activity_bonus', 'default_focus_minutes', 'default_break_minutes',
        'notify_schedule', 'schedule_lead_minutes', 'notify_habits', 'habit_reminder_time',
        'notify_goals', 'goal_lead_days', 'notify_daily_goal', 'daily_goal_reminder_time',
    ];

    protected function casts(): array
    {
        return [
            'daily_habits_enabled' => 'boolean', 'notify_schedule' => 'boolean', 'notify_habits' => 'boolean',
            'notify_goals' => 'boolean', 'notify_daily_goal' => 'boolean',
        ];
    }
}
