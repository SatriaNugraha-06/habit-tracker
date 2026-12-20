<?php

namespace App\Http\Requests;

use App\Models\StudySchedule;
use App\Services\ScheduleService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class ScheduleRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:150'],
            'topic' => ['nullable', 'string', 'max:150'],
            'goal_id' => ['nullable', Rule::exists('goals', 'id')->where('user_id', $this->user()->id)->whereNull('deleted_at')],
            'schedule_date' => ['required', 'date_format:Y-m-d'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $v) {
            if ($v->errors()->isNotEmpty()) {
                return;
            }
            $current = $this->route('schedule');
            $ignore = $current instanceof StudySchedule ? $current->id : null;
            if (app(ScheduleService::class)->hasConflict($this->user(), $this->input('schedule_date'), $this->input('start_time').':00', $this->input('end_time').':00', $ignore)) {
                $v->errors()->add('start_time', 'Jadwal bertabrakan dengan jadwal lain pada tanggal yang sama.');
            }
        }];
    }

    /** @return array<string,mixed> */
    public function payload(): array
    {
        $d = $this->validated();
        $d['start_time'] .= ':00';
        $d['end_time'] .= ':00';

        return $d;
    }
}
