<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class HabitRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'category' => ['nullable', 'string', 'max:80'],
            'frequency' => ['required', Rule::in(['daily', 'weekly', 'days'])],
            'weekly_target' => ['required_if:frequency,weekly', 'nullable', 'integer', 'between:1,7'],
            'days' => ['required_if:frequency,days', 'nullable', 'array', 'min:1'],
            'days.*' => ['integer', 'between:1,7'],
            'target_value' => ['required', 'integer', 'min:1', 'max:100000'],
            'target_unit' => ['nullable', 'string', 'max:30'],
            'reminder_time' => ['nullable', 'date_format:H:i'],
            'start_date' => ['nullable', 'date_format:Y-m-d'],
        ];
    }

    /** @return array<string,mixed> */
    public function payload(): array
    {
        $d = $this->validated();
        $d['weekly_target'] = $d['frequency'] === 'weekly' ? $d['weekly_target'] : null;
        $d['days'] = $d['frequency'] === 'days' ? array_values(array_unique(array_map('intval', $d['days']))) : null;
        $d['start_date'] = $d['start_date'] ?? $this->user()->today()->toDateString();

        return $d;
    }
}
