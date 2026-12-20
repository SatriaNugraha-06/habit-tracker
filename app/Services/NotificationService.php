<?php

namespace App\Services;

use App\Models\User;
use App\Models\UserNotification;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;

/**
 * Notifikasi internal. Pengingat dibuat dari data aktual saat pengguna membuka aplikasi
 * (disinkronkan maksimal 1x/menit) dan didedupe lewat dedupe_key, sehingga tidak dobel.
 * Pengingat berulang = kunci per hari (habit, daily goal, deadline goal).
 */
class NotificationService
{
    public function __construct(private HabitService $habits, private DailyGoalService $daily) {}

    public function syncThrottled(User $user): void
    {
        Cache::remember("notif-sync:{$user->id}", 60, function () use ($user) {
            $this->sync($user);

            return true;
        });
    }

    public function sync(User $user): void
    {
        $s = $user->prefs();
        $now = $user->now();
        $today = $now->startOfDay();
        $d = $today->toDateString();

        if ($s->notify_schedule) {
            $user->schedules()->where('schedule_date', $d)->where('status', 'upcoming')->get()->each(function ($sc) use ($user, $s, $today, $now) {
                $start = CarbonImmutable::parse($today->toDateString().' '.substr((string) $sc->start_time, 0, 5), $user->tz());
                $end = CarbonImmutable::parse($today->toDateString().' '.substr((string) $sc->end_time, 0, 5), $user->tz());
                $remind = $start->subMinutes($s->schedule_lead_minutes);
                if ($now->gte($remind) && $now->lt($end)) {
                    $this->make($user, 'schedule', 'schedule:'.$sc->id, 'Jadwal belajar segera dimulai', $sc->title.' pukul '.substr((string) $sc->start_time, 0, 5), '/planner', $remind);
                }
            });
        }

        if ($s->notify_habits) {
            foreach ($this->habits->listFor($user, $today) as $h) {
                $model = $user->habits()->find($h['id']);
                $time = substr((string) ($model->reminder_time ?: $s->habit_reminder_time), 0, 5);
                $at = CarbonImmutable::parse("{$d} {$time}", $user->tz());
                if ($h['due'] && ! $h['completed'] && $now->gte($at)) {
                    $this->make($user, 'habit', "habit:{$h['id']}:{$d}", 'Habit belum dicatat: '.$h['name'], 'Catat penyelesaian habit hari ini.', '/habits', $at);
                }
            }
        }

        if ($s->notify_goals) {
            $limit = $today->addDays($s->goal_lead_days)->toDateString();
            $user->goals()->where('status', '!=', 'completed')->whereNotNull('deadline')->where('deadline', '<=', $limit)->get()->each(function ($g) use ($user, $d, $today) {
                $days = (int) $today->diffInDays(CarbonImmutable::parse(substr((string) $g->deadline, 0, 10), $user->tz()), false);
                $when = $days < 0 ? 'sudah lewat '.abs($days).' hari' : ($days === 0 ? 'hari ini' : "{$days} hari lagi");
                $this->make($user, 'goal', "goal:{$g->id}:{$d}", 'Deadline goal: '.$g->name, "Deadline {$when} ({$g->current_value}/{$g->target_value} {$g->unit}).", '/goals', $today);
            });
        }

        if ($s->notify_daily_goal) {
            $at = CarbonImmutable::parse("{$d} ".substr((string) $s->daily_goal_reminder_time, 0, 5), $user->tz());
            $p = $this->daily->progress($user, $today);
            if ($p['ratio'] !== null && ! $p['achieved'] && $now->gte($at)) {
                $this->make($user, 'daily_goal', "daily:{$d}", 'Target harian belum tercapai', 'Progres hari ini '.(int) round($p['ratio'] * 100).'%.', '/', $at);
            }
        }
    }

    private function make(User $user, string $type, string $key, string $title, string $body, string $link, CarbonImmutable $at): void
    {
        UserNotification::firstOrCreate(
            ['user_id' => $user->id, 'dedupe_key' => $key],
            ['type' => $type, 'title' => $title, 'body' => $body, 'link' => $link, 'remind_at' => $at->utc()],
        );
    }

    public function unreadCount(User $user): int
    {
        return $this->visible($user)->whereNull('read_at')->count();
    }

    /** Notifikasi yang tidak sedang di-snooze. */
    public function visible(User $user)
    {
        return $user->appNotifications()->where(fn ($q) => $q->whereNull('snoozed_until')->orWhere('snoozed_until', '<=', now()));
    }
}
