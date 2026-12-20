<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class NoteRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:150'],
            'body' => ['required', 'string', 'max:20000'],
            'category' => ['nullable', 'string', 'max:80'],
            'note_date' => ['required', 'date_format:Y-m-d'],
            'focus_session_id' => ['nullable', Rule::exists('focus_sessions', 'id')->where('user_id', $this->user()->id)->where('status', 'completed')],
        ];
    }
}
