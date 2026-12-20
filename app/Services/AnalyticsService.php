<?php

namespace App\Services;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    public function __construct(private StreakService $streaks, private HabitService $habits, private XpService $xp) {}

    /** @return array<string,int> tanggal => total menit belajar (aktivitas, termasuk hasil sesi fokus) */
    public function minutesByDate(User $user, string $from, string $to): array
    {
        return DB::table('learning_activities')
            ->where('user_id', $user->id)->whereNull('deleted_at')->whereBetween('activity_date', [$from, $to])
            ->selectRaw('activity_date as d, SUM(duration_minutes) as m')->groupBy('activity_date')->get()
            ->mapWithKeys(fn ($r) => [substr((string) $r->d, 0, 10) => (int) $r->m])->all();
    }

    public function totalMinutes(User $user): int
    {
        return (int) DB::table('learning_activities')->where('user_id', $user->id)->whereNull('deleted_at')->sum('duration_minutes');
    }

    public function sumRange(array $byDate, CarbonImmutable $from, CarbonImmutable $to): int
    {
        $sum = 0;
        for ($d = $from; $d->lte($to); $d = $d->addDay()) {
            $sum += $byDate[$d->toDateString()] ?? 0;
        }

        return $sum;
    }

    /** @return array<string,mixed> */
    public function summary(User $user): array
    {
        $today = $user->today();
        $byDate = $this->minutesByDate($user, $today->subMonths(7)->startOfMonth()->toDateString(), $today->toDateString());
        $weekStart = $today->startOfWeek();

        $daily = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = $today->subDays($i);
            $daily[] = ['date' => $d->toDateString(), 'minutes' => $byDate[$d->toDateString()] ?? 0];
        }
        $weekly = [];
        for ($i = 7; $i >= 0; $i--) {
            $ws = $weekStart->subWeeks($i);
            $weekly[] = ['date' => $ws->toDateString(), 'minutes' => $this->sumRange($byDate, $ws, $ws->addDays(6))];
        }
        $monthly = [];
        for ($i = 5; $i >= 0; $i--) {
            $ms = $today->startOfMonth()->subMonths($i);
            $monthly[] = ['date' => $ms->toDateString(), 'minutes' => $this->sumRange($byDate, $ms, $ms->endOfMonth()->startOfDay())];
        }
        $weekday = array_fill(1, 7, 0);
        for ($d = $today->subDays(55); $d->lte($today); $d = $d->addDay()) {
            $weekday[$d->dayOfWeekIso] += $byDate[$d->toDateString()] ?? 0;
        }
        $heatFrom = $today->subDays(181);
        $heatmap = [];
        foreach ($byDate as $date => $m) {
            if ($date >= $heatFrom->toDateString() && $m > 0) {
                $heatmap[$date] = $m;
            }
        }

        $rates = [];
        foreach ($user->habits()->get() as $h) {
            if (($r = $this->habits->completionRate($h, $user, 30)) !== null) {
                $rates[] = $r;
            }
        }
        $goals = $user->goals()->count();

        return [
            'total_minutes' => $this->totalMinutes($user),
            'today_minutes' => $byDate[$today->toDateString()] ?? 0,
            'week_minutes' => $this->sumRange($byDate, $weekStart, $today),
            'month_minutes' => $this->sumRange($byDate, $today->startOfMonth(), $today),
            'streak' => $this->streaks->studyStreak($user),
            'habit_completion_rate' => $rates ? round(array_sum($rates) / count($rates), 4) : null,
            'goal_completion_rate' => $goals ? round($user->goals()->where('status', 'completed')->count() / $goals, 4) : null,
            'xp' => $this->xp->summary($user),
            'daily' => $daily, 'weekly' => $weekly, 'monthly' => $monthly,
            'weekday' => array_map(fn ($iso, $m) => ['iso' => $iso, 'minutes' => $m], array_keys($weekday), $weekday),
            'heatmap' => $heatmap,
            'distribution' => $this->distribution($user, $today->subDays(29)->toDateString(), $today->toDateString()),
            'insights' => $this->insights($user, $byDate),
        ];
    }

    /** @return array<int,array{name:string,minutes:int}> */
    public function distribution(User $user, string $from, string $to): array
    {
        return DB::table('learning_activities as a')->join('learning_categories as c', 'c.id', '=', 'a.category_id')
            ->where('a.user_id', $user->id)->whereNull('a.deleted_at')->whereBetween('a.activity_date', [$from, $to])
            ->selectRaw('c.name as name, SUM(a.duration_minutes) as minutes')->groupBy('c.name')
            ->havingRaw('SUM(a.duration_minutes) > 0')->orderByDesc('minutes')->get()
            ->map(fn ($r) => ['name' => $r->name, 'minutes' => (int) $r->minutes])->all();
    }

    /**
     * Insight berbasis aturan. Setiap insight menyebut rentang waktu + dasar hitung, dan hanya
     * muncul bila syarat minimum datanya terpenuhi (tidak ada klaim tanpa data).
     *
     * @param array<string,int>|null $byDate
     * @return array<int,array{key:string,tone:string,text:string,basis:string}>
     */
    public function insights(User $user, ?array $byDate = null): array
    {
        $today = $user->today();
        $byDate ??= $this->minutesByDate($user, $today->subDays(60)->toDateString(), $today->toDateString());
        $out = [];

        // 1) 7 hari terakhir vs 7 hari sebelumnya (minimal 30 menit di periode pembanding)
        $cur = $this->sumRange($byDate, $today->subDays(6), $today);
        $prev = $this->sumRange($byDate, $today->subDays(13), $today->subDays(7));
        if ($prev >= 30) {
            $pct = (int) round(($cur - $prev) / $prev * 100);
            [$tone, $text] = match (true) {
                $pct >= 10 => ['good', "Waktu belajar naik {$pct}% dibanding 7 hari sebelumnya."],
                $pct <= -10 => ['warn', 'Waktu belajar turun '.abs($pct).'% dibanding 7 hari sebelumnya.'],
                default => ['neutral', 'Waktu belajar relatif stabil dibanding 7 hari sebelumnya.'],
            };
            $out[] = ['key' => 'week_compare', 'tone' => $tone, 'text' => $text, 'basis' => "7 hari terakhir: {$cur} menit vs 7 hari sebelumnya: {$prev} menit"];
        }

        // 2) Target mingguan (minggu berjalan, Senin-hari ini)
        if (($target = $user->prefs()->weekly_minutes_target) > 0) {
            $week = $this->sumRange($byDate, $today->startOfWeek(), $today);
            $out[] = $week >= $target
                ? ['key' => 'weekly_target', 'tone' => 'good', 'text' => 'Target belajar mingguan sudah tercapai.', 'basis' => "Minggu ini: {$week} dari {$target} menit"]
                : ['key' => 'weekly_target', 'tone' => 'warn', 'text' => 'Target belajar mingguan belum tercapai.', 'basis' => "Minggu ini: {$week} dari {$target} menit (".(int) round($week / $target * 100).'%)'];
        }

        // 3) Habit belum konsisten (minimal 7 hari terjadwal dalam 30 hari terakhir, rate < 50%)
        foreach ($user->habits()->get() as $h) {
            $rate = $this->habits->completionRate($h, $user, 30);
            if ($rate !== null && $rate < 0.5 && $this->habits->scheduledDays($h, $user, 30) >= 7) {
                $out[] = ['key' => 'habit_'.$h->id, 'tone' => 'warn', 'text' => "Habit \"{$h->name}\" belum konsisten.", 'basis' => 'Completion rate 30 hari terakhir: '.(int) round($rate * 100).'%'];
            }
        }

        // 4) Waktu favorit sesi fokus (minimal 5 sesi dalam 60 hari, satu bucket >= 50%)
        $hours = DB::table('focus_sessions')->where('user_id', $user->id)->where('status', 'completed')
            ->where('started_at', '>=', now()->subDays(60))->pluck('started_at')
            ->map(fn ($t) => CarbonImmutable::parse($t, 'UTC')->setTimezone($user->tz())->hour);
        if ($hours->count() >= 5) {
            $buckets = $hours->groupBy(fn ($h) => match (true) {
                $h >= 5 && $h <= 11 => 'pagi', $h >= 12 && $h <= 17 => 'siang/sore', $h >= 18 && $h <= 22 => 'malam', default => 'larut malam'
            })->map->count()->sortDesc();
            $top = $buckets->keys()->first();
            if ($buckets->first() / $hours->count() >= 0.5) {
                $out[] = ['key' => 'peak_time', 'tone' => 'neutral', 'text' => "Sesi fokus paling sering dilakukan pada waktu {$top}.", 'basis' => "{$buckets->first()} dari {$hours->count()} sesi (60 hari terakhir)"];
            }
        }

        return $out;
    }
}
