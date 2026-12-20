<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class ScheduleService
{
    /** Jadwal "upcoming" yang waktu selesainya sudah lewat (zona waktu pengguna) otomatis menjadi "missed". */
    public function markMissed(User $user): void
    {
        $now = $user->now();
        DB::table('study_schedules')->where('user_id', $user->id)->where('status', 'upcoming')
            ->where(fn ($q) => $q->where('schedule_date', '<', $now->toDateString())
                ->orWhere(fn ($q2) => $q2->where('schedule_date', $now->toDateString())->where('end_time', '<', $now->format('H:i:s'))))
            ->update(['status' => 'missed']);
    }

    /** Ada jadwal lain pada tanggal yang sama yang bertabrakan dengan rentang waktu ini? */
    public function hasConflict(User $user, string $date, string $start, string $end, ?int $ignoreId = null): bool
    {
        return $user->schedules()->where('schedule_date', $date)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->where('start_time', '<', $end)->where('end_time', '>', $start)->exists();
    }
}
