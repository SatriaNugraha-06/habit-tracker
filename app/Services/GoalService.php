<?php

namespace App\Services;

use App\Models\Goal;

/**
 * Progres goal dihitung dari data aktual, bukan angka dari frontend:
 *  - activities : jumlah aktivitas "completed" yang tertaut ke goal
 *  - minutes    : total menit belajar aktivitas yang tertaut ke goal
 *  - manual     : total entri progres manual (goal_logs source_type=manual)
 */
class GoalService
{
    public function recalculate(Goal $goal, ?string $note = null): Goal
    {
        $new = match ($goal->auto_source) {
            'activities' => $goal->activities()->where('status', 'completed')->count(),
            'minutes' => (int) $goal->activities()->sum('duration_minutes'),
            default => (int) $goal->logs()->where('source_type', 'manual')->sum('delta'),
        };
        $new = max(0, (int) $new);
        $old = $goal->current_value;
        $status = $new >= $goal->target_value ? 'completed' : ($new > 0 ? 'in_progress' : 'not_started');

        $goal->forceFill([
            'current_value' => $new,
            'status' => $status,
            'completed_at' => $status === 'completed' ? ($goal->completed_at ?? now()) : null,
        ])->save();

        if ($new !== $old && $goal->auto_source !== 'manual') {
            $goal->logs()->create([
                'user_id' => $goal->user_id, 'delta' => $new - $old, 'value_after' => $new,
                'source_type' => 'auto', 'note' => $note,
            ]);
        }

        return $goal;
    }

    public function addManual(Goal $goal, int $delta, ?string $note = null): Goal
    {
        $current = (int) $goal->logs()->where('source_type', 'manual')->sum('delta');
        $delta = max($delta, -$current); // progres tidak boleh negatif
        if ($delta !== 0) {
            $goal->logs()->create([
                'user_id' => $goal->user_id, 'delta' => $delta, 'value_after' => $current + $delta,
                'source_type' => 'manual', 'note' => $note,
            ]);
        }

        return $this->recalculate($goal);
    }
}
