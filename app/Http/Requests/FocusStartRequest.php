<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FocusStartRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $uid = $this->user()->id;

        return [
            'title' => ['required', 'string', 'max:150'],
            'planned_minutes' => ['required', 'integer', 'between:1,240'],
            'break_minutes' => ['required', 'integer', 'between:0,60'],
            'activity_id' => ['nullable', Rule::exists('learning_activities', 'id')->where('user_id', $uid)->whereNull('deleted_at')],
            'category_id' => ['nullable', Rule::exists('learning_categories', 'id')->where('user_id', $uid)],
        ];
    }
}
