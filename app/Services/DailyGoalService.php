<?php

namespace App\Services;

use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

/** Progres target harian dari aktivitas aktual; beberapa indikator dapat aktif sekaligus. */
class DailyGoalService
{
    public function __construct(private HabitService $habits) {}

    /** @return array{indicators:array<int,array<string,mixed>>,ratio:?float,achieved:bool} */
    public function progress(User $user, CarbonInterface $date): array
    {
        $s = $user->prefs();
        $d = $date->toDateString();
        $ind = [];

        if ($s->daily_minutes_target) {
            $v = (int) DB::table('learning_activities')->where('user_id', $user->id)->whereNull('deleted_at')
                ->where('activity_date', $d)->sum('duration_minutes');
            $ind[] = $this->item('minutes', 'Durasi belajar', $v, $s->daily_minutes_target, 'menit');
        }
        if ($s->daily_sessions_target) {
            $v = DB::table('focus_sessions')->where('user_id', $user->id)->where('status', 'completed')->where('session_date', $d)->count();
            $ind[] = $this->item('sessions', 'Sesi fokus', $v, $s->daily_sessions_target, 'sesi');
        }
        if ($s->daily_habits_enabled) {
            $due = array_filter($this->habits->listFor($user, $date), fn ($h) => $h['due']);
            if ($due) {
                $done = count(array_filter($due, fn ($h) => $h['completed']));
                $ind[] = $this->item('habits', 'Habit hari ini', $done, count($due), 'habit');
            }
        }
        if ($s->daily_activity_category_id && $s->daily_activity_count) {
            $v = DB::table('learning_activities')->where('user_id', $user->id)->whereNull('deleted_at')
                ->where('activity_date', $d)->where('category_id', $s->daily_activity_category_id)->where('status', 'completed')->count();
            $name = DB::table('learning_categories')->where('id', $s->daily_activity_category_id)->value('name');
            $ind[] = $this->item('activity', 'Aktivitas '.$name, $v, $s->daily_activity_count, 'aktivitas');
        }

        $ratio = $ind ? round(array_sum(array_column($ind, 'ratio')) / count($ind), 4) : null;

        return ['indicators' => $ind, 'ratio' => $ratio, 'achieved' => $ratio !== null && $ratio >= 1.0];
    }

    private function item(string $key, string $label, int $current, int $target, string $unit): array
    {
        return [
            'key' => $key, 'label' => $label, 'current' => $current, 'target' => $target, 'unit' => $unit,
            'ratio' => $target > 0 ? min(1.0, round($current / $target, 4)) : 0.0,
        ];
    }
}
