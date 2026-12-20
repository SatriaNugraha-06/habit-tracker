<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PreferencesRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'daily_minutes_target' => ['nullable', 'integer', 'between:1,1440'],
            'daily_sessions_target' => ['nullable', 'integer', 'between:1,50'],
            'daily_habits_enabled' => ['required', 'boolean'],
            'daily_activity_category_id' => ['nullable', Rule::exists('learning_categories', 'id')->where('user_id', $this->user()->id)],
            'daily_activity_count' => ['nullable', 'integer', 'between:1,50', 'required_with:daily_activity_category_id'],
            'weekly_minutes_target' => ['nullable', 'integer', 'between:1,10080'],
            'xp_per_minute' => ['required', 'integer', 'between:0,100'],
            'xp_activity_bonus' => ['required', 'integer', 'between:0,1000'],
            'default_focus_minutes' => ['required', 'integer', 'between:1,240'],
            'default_break_minutes' => ['required', 'integer', 'between:0,60'],
            'notify_schedule' => ['required', 'boolean'],
            'schedule_lead_minutes' => ['required', 'integer', 'between:0,240'],
            'notify_habits' => ['required', 'boolean'],
            'habit_reminder_time' => ['required', 'date_format:H:i'],
            'notify_goals' => ['required', 'boolean'],
            'goal_lead_days' => ['required', 'integer', 'between:0,30'],
            'notify_daily_goal' => ['required', 'boolean'],
            'daily_goal_reminder_time' => ['required', 'date_format:H:i'],
        ];
    }
}
