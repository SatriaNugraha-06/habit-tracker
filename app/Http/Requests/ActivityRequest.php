<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ActivityRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $uid = $this->user()->id;

        return [
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:2000'],
            'topic' => ['nullable', 'string', 'max:150'],
            'category_id' => ['required', Rule::exists('learning_categories', 'id')->where('user_id', $uid)],
            'goal_id' => ['nullable', Rule::exists('goals', 'id')->where('user_id', $uid)->whereNull('deleted_at')],
            'duration_minutes' => ['required', 'integer', 'min:0', 'max:1440'],
            'activity_date' => ['required', 'date_format:Y-m-d'],
            'status' => ['required', Rule::in(['planned', 'in_progress', 'completed'])],
        ];
    }
}
