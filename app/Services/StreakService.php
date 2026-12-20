<?php

namespace App\Services;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Study streak = jumlah hari berurutan (menurut zona waktu pengguna, ganti hari 00:00 lokal)
 * yang memiliki minimal satu aktivitas belajar yang memenuhi syarat:
 *   aktivitas berstatus "completed" ATAU berdurasi > 0 menit (sesi fokus selalu menghasilkan aktivitas).
 * Hari ini yang belum ada aktivitas tidak memutus streak (masih ada waktu); streak putus
 * jika kemarin kosong. Streak habit dihitung terpisah di HabitService berdasarkan jadwal habit.
 */
class StreakService
{
    /** @return array<int,string> tanggal (Y-m-d) unik, urut naik */
    public function studyDates(User $user): array
    {
        return DB::table('learning_activities')
            ->where('user_id', $user->id)->whereNull('deleted_at')
            ->where(fn ($q) => $q->where('status', 'completed')->orWhere('duration_minutes', '>', 0))
            ->distinct()->orderBy('activity_date')->pluck('activity_date')
            ->map(fn ($d) => substr((string) $d, 0, 10))->all();
    }

    /** @return array{current:int,longest:int,studied_today:bool} */
    public function studyStreak(User $user): array
    {
        return $this->fromDates($this->studyDates($user), $user->today());
    }

    /** @param array<int,string> $dates urut naik */
    public function fromDates(array $dates, CarbonImmutable $today): array
    {
        $set = array_flip($dates);
        $studiedToday = isset($set[$today->toDateString()]);

        $longest = 0;
        $run = 0;
        $prev = null;
        foreach ($dates as $d) {
            $run = ($prev !== null && CarbonImmutable::parse($prev)->addDay()->toDateString() === $d) ? $run + 1 : 1;
            $longest = max($longest, $run);
            $prev = $d;
        }

        $cursor = $studiedToday ? $today : $today->subDay();
        $current = 0;
        while (isset($set[$cursor->toDateString()])) {
            $current++;
            $cursor = $cursor->subDay();
        }

        return ['current' => $current, 'longest' => $longest, 'studied_today' => $studiedToday];
    }
}
