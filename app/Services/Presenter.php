<?php

namespace App\Services;

use App\Models\Goal;
use App\Models\LearningActivity;
use App\Models\StudySchedule;

/** Bentuk data yang dikirim ke React (eksplisit, agar tidak membocorkan kolom internal). */
class Presenter
{
    public static function activity(LearningActivity $a): array
    {
        return [
            'id' => $a->id, 'title' => $a->title, 'description' => $a->description, 'topic' => $a->topic,
            'duration_minutes' => $a->duration_minutes, 'activity_date' => $a->activity_date, 'status' => $a->status,
            'category_id' => $a->category_id, 'category' => $a->category?->name,
            'goal_id' => $a->goal_id, 'goal' => $a->goal?->name,
        ];
    }

    public static function goal(Goal $g, bool $detail = false): array
    {
        $out = [
            'id' => $g->id, 'type' => $g->type, 'name' => $g->name, 'description' => $g->description,
            'category' => $g->category, 'target_value' => $g->target_value, 'current_value' => $g->current_value,
            'unit' => $g->unit, 'auto_source' => $g->auto_source, 'start_date' => $g->start_date,
            'deadline' => $g->deadline, 'status' => $g->status,
            'percent' => (int) min(100, round($g->current_value / max(1, $g->target_value) * 100)),
        ];
        if ($detail) {
            $out['milestones'] = $g->milestones->map(fn ($m) => ['id' => $m->id, 'title' => $m->title, 'is_done' => $m->is_done])->all();
            $out['logs'] = $g->logs()->latest('id')->limit(8)->get()->map(fn ($l) => [
                'id' => $l->id, 'delta' => $l->delta, 'value_after' => $l->value_after, 'note' => $l->note,
                'source_type' => $l->source_type, 'at' => $l->created_at?->toIso8601String(),
            ])->all();
        }

        return $out;
    }

    public static function schedule(StudySchedule $s): array
    {
        return [
            'id' => $s->id, 'title' => $s->title, 'topic' => $s->topic, 'schedule_date' => $s->schedule_date,
            'start_time' => substr((string) $s->start_time, 0, 5), 'end_time' => substr((string) $s->end_time, 0, 5),
            'status' => $s->status, 'goal_id' => $s->goal_id, 'goal' => $s->goal?->name,
        ];
    }
}
