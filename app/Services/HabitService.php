<?php

namespace App\Services;

use App\Models\Habit;
use App\Models\HabitLog;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/**
 * Flexible Habit:
 *  - daily  : dijadwalkan setiap hari
 *  - days   : hanya pada hari tertentu (ISO 1=Senin..7=Minggu)
 *  - weekly : target N kali per minggu (Senin-Minggu), hari bebas
 * Streak mengikuti jadwal: hari yang tidak dijadwalkan dilewati, bukan dianggap gagal.
 */
class HabitService
{
    public function isScheduled(Habit $habit, CarbonInterface $date): bool
    {
        if ($habit->frequency === 'days') {
            return in_array($date->dayOfWeekIso, array_map('intval', $habit->days ?? []), true);
        }

        return true;
    }

    public function isDone(Habit $habit, int $value): bool
    {
        return $value >= max(1, $habit->target_value);
    }

    /** @return array<string,int> tanggal => nilai */
    public function logs(Habit $habit, string $from, string $to): array
    {
        return HabitLog::query()->toBase()
            ->where('habit_id', $habit->id)->whereBetween('log_date', [$from, $to])
            ->pluck('value', 'log_date')
            ->mapWithKeys(fn ($v, $d) => [substr((string) $d, 0, 10) => (int) $v])->all();
    }

    /** @return array{current:int,longest:int,unit:string} */
    public function streak(Habit $habit, User $user): array
    {
        $today = $user->today();
        $start = $this->start($habit, $user);
        $logs = $this->logs($habit, $start->toDateString(), $today->toDateString());

        if ($habit->frequency === 'weekly') {
            $target = max(1, (int) $habit->weekly_target);
            $weeks = [];
            for ($w = $start->startOfWeek(); $w->lte($today); $w = $w->addWeek()) {
                $weeks[$w->toDateString()] = 0;
            }
            foreach ($logs as $date => $v) {
                if ($this->isDone($habit, $v)) {
                    $weeks[CarbonImmutable::parse($date)->startOfWeek()->toDateString()]++;
                }
            }
            $units = array_map(fn ($c) => $c >= $target, $weeks);
            $unit = 'minggu';
        } else {
            $units = [];
            for ($d = $start; $d->lte($today); $d = $d->addDay()) {
                if ($this->isScheduled($habit, $d)) {
                    $units[$d->toDateString()] = $this->isDone($habit, $logs[$d->toDateString()] ?? 0);
                }
            }
            $unit = 'hari';
        }

        return $this->runs($units) + ['unit' => $unit];
    }

    /** @param array<string,bool> $units urut kronologis; unit terakhir (hari/minggu berjalan) punya masa tenggang */
    private function runs(array $units): array
    {
        $longest = 0;
        $run = 0;
        foreach ($units as $ok) {
            $run = $ok ? $run + 1 : 0;
            $longest = max($longest, $run);
        }

        $vals = array_values($units);
        $i = count($vals) - 1;
        if ($i >= 0 && ! $vals[$i]) {
            $i--; // periode berjalan belum selesai: belum memutus streak
        }
        $current = 0;
        for (; $i >= 0 && $vals[$i]; $i--) {
            $current++;
        }

        return ['current' => $current, 'longest' => $longest];
    }

    /** Completion rate 0..1 untuk $days hari terakhir; null jika belum ada data yang bisa dinilai. */
    public function completionRate(Habit $habit, User $user, int $days = 30): ?float
    {
        $today = $user->today();
        $from = $today->subDays($days - 1);
        $start = $this->start($habit, $user);
        if ($start->gt($from)) {
            $from = $start;
        }
        if ($from->gt($today)) {
            return null;
        }
        $logs = $this->logs($habit, $from->toDateString(), $today->toDateString());

        if ($habit->frequency === 'weekly') {
            $span = $from->diffInDays($today) + 1;
            $expected = max(1, (int) $habit->weekly_target) * $span / 7;
            $done = count(array_filter($logs, fn ($v) => $this->isDone($habit, $v)));

            return $expected > 0 ? min(1.0, round($done / $expected, 4)) : null;
        }

        $scheduled = 0;
        $done = 0;
        for ($d = $from; $d->lte($today); $d = $d->addDay()) {
            if ($this->isScheduled($habit, $d)) {
                $scheduled++;
                $done += $this->isDone($habit, $logs[$d->toDateString()] ?? 0) ? 1 : 0;
            }
        }

        return $scheduled > 0 ? round($done / $scheduled, 4) : null;
    }

    /** @return array{scheduled:int} jumlah hari terjadwal dalam jendela rate (untuk syarat minimum data insight) */
    public function scheduledDays(Habit $habit, User $user, int $days = 30): int
    {
        $today = $user->today();
        $from = $today->subDays($days - 1);
        $start = $this->start($habit, $user);
        $from = $start->gt($from) ? $start : $from;
        $n = 0;
        for ($d = $from; $d->lte($today); $d = $d->addDay()) {
            $n += $this->isScheduled($habit, $d) ? 1 : 0;
        }

        return $habit->frequency === 'weekly' ? (int) floor(($from->diffInDays($today) + 1) / 7 * max(1, (int) $habit->weekly_target)) : $n;
    }

    /**
     * Daftar habit untuk satu tanggal: nilai log, status selesai, dan apakah "jatuh tempo".
     *
     * @return array<int,array<string,mixed>>
     */
    public function listFor(User $user, CarbonInterface $date): array
    {
        $d = $date->toDateString();
        $weekStart = $date->startOfWeek()->toDateString();
        $weekEnd = $date->endOfWeek()->toDateString();

        return $user->habits()->where('start_date', '<=', $d)->orderBy('name')->get()->map(function (Habit $h) use ($date, $d, $weekStart, $weekEnd) {
            $week = $this->logs($h, $weekStart, $weekEnd);
            $value = $week[$d] ?? 0;
            $done = $this->isDone($h, $value);
            $weekDone = count(array_filter($week, fn ($v) => $this->isDone($h, $v)));
            $due = $h->frequency === 'weekly'
                ? ($done || $weekDone < max(1, (int) $h->weekly_target))
                : $this->isScheduled($h, $date);

            return [
                'id' => $h->id, 'name' => $h->name, 'category' => $h->category, 'frequency' => $h->frequency,
                'target_value' => $h->target_value, 'target_unit' => $h->target_unit,
                'weekly_target' => $h->weekly_target, 'week_done' => $weekDone,
                'value' => $value, 'completed' => $done, 'due' => $due,
            ];
        })->all();
    }

    private function start(Habit $habit, User $user): CarbonImmutable
    {
        $start = CarbonImmutable::parse(substr((string) $habit->start_date, 0, 10), $user->tz())->startOfDay();

        return $start->gt($user->today()) ? $user->today() : $start;
    }
}
