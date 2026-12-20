<?php

namespace App\Services;

use App\Models\FocusSession;
use App\Models\LearningActivity;
use App\Models\LearningNote;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Timer berbasis waktu aktual di server: durasi = accumulated_seconds + (sekarang - last_resumed_at).
 * Klien hanya menampilkan; backend menghitung ulang durasi saat sesi diselesaikan (dibatasi
 * maksimal durasi yang direncanakan) sehingga nilai dari browser tidak dipercaya.
 */
class FocusTimerService
{
    public const MIN_SECONDS = 60;

    public function __construct(private XpService $xp, private LearningService $learning) {}

    public function active(User $user): ?FocusSession
    {
        return $user->focusSessions()->whereIn('status', ['running', 'paused'])->latest('id')->first();
    }

    public function elapsed(FocusSession $s, ?CarbonInterface $now = null): int
    {
        $now ??= now();
        $elapsed = (int) $s->accumulated_seconds;
        if ($s->status === 'running' && $s->last_resumed_at) {
            $elapsed += max(0, $now->getTimestamp() - $s->last_resumed_at->getTimestamp());
        }

        return $elapsed;
    }

    /** @param array{title:string,planned_minutes:int,break_minutes:int,activity_id?:?int,category_id?:?int} $data */
    public function start(User $user, array $data): FocusSession
    {
        return DB::transaction(function () use ($user, $data) {
            User::whereKey($user->id)->lockForUpdate()->first(); // serialisasi start paralel
            if ($this->active($user)) {
                throw ValidationException::withMessages(['title' => 'Masih ada sesi fokus yang berjalan. Selesaikan atau batalkan dulu.']);
            }

            $activity = ! empty($data['activity_id']) ? $user->activities()->find($data['activity_id']) : null;

            return FocusSession::create([
                'user_id' => $user->id,
                'activity_id' => $activity?->id,
                'category_id' => $activity?->category_id ?? ($data['category_id'] ?? null),
                'title' => $data['title'],
                'planned_seconds' => $data['planned_minutes'] * 60,
                'break_seconds' => $data['break_minutes'] * 60,
                'status' => 'running',
                'started_at' => now(),
                'last_resumed_at' => now(),
            ]);
        });
    }

    public function pause(User $user, FocusSession $session): FocusSession
    {
        return $this->locked($user, $session, function (FocusSession $s) {
            if ($s->status === 'running') {
                $s->forceFill(['accumulated_seconds' => $this->elapsed($s), 'last_resumed_at' => null, 'status' => 'paused'])->save();
            }

            return $s;
        });
    }

    public function resume(User $user, FocusSession $session): FocusSession
    {
        return $this->locked($user, $session, function (FocusSession $s) {
            if ($s->status === 'paused') {
                $s->forceFill(['last_resumed_at' => now(), 'status' => 'running'])->save();
            }

            return $s;
        });
    }

    /** Membatalkan sesi: tidak ada XP dan tidak ada aktivitas yang dibuat. */
    public function cancel(User $user, FocusSession $session): FocusSession
    {
        return $this->locked($user, $session, function (FocusSession $s) {
            if (in_array($s->status, ['running', 'paused'], true)) {
                $elapsed = $this->elapsed($s);
                $s->forceFill([
                    'accumulated_seconds' => $elapsed, 'last_resumed_at' => null, 'status' => 'cancelled',
                    'ended_at' => now(), 'actual_seconds' => min($elapsed, $s->planned_seconds),
                ])->save();
            }

            return $s;
        });
    }

    /**
     * Menyelesaikan sesi (alur 9.1 PRD) dalam satu transaksi dan idempoten:
     * pemanggilan ulang pada sesi yang sudah selesai tidak mengubah apa pun.
     *
     * @return array{session:FocusSession,already:bool,xp_earned:int,level_up:?int}
     */
    public function complete(User $user, FocusSession $session, ?string $notes = null): array
    {
        return DB::transaction(function () use ($user, $session, $notes) {
            $s = FocusSession::where('user_id', $user->id)->lockForUpdate()->findOrFail($session->id);

            if ($s->status === 'completed') {
                return ['session' => $s, 'already' => true, 'xp_earned' => 0, 'level_up' => null];
            }
            if ($s->status === 'cancelled') {
                throw ValidationException::withMessages(['session' => 'Sesi ini sudah dibatalkan.']);
            }

            $now = now();
            $elapsed = $this->elapsed($s, $now);
            $actual = min($elapsed, (int) $s->planned_seconds);
            if ($actual < self::MIN_SECONDS) {
                throw ValidationException::withMessages(['session' => 'Sesi baru berjalan kurang dari 1 menit. Lanjutkan belajar atau batalkan sesi.']);
            }

            $local = CarbonImmutable::instance($now)->setTimezone($user->tz());
            $minutes = max(1, (int) round($actual / 60));

            $s->forceFill([
                'status' => 'completed', 'accumulated_seconds' => $elapsed, 'last_resumed_at' => null,
                'ended_at' => $now, 'actual_seconds' => $actual, 'session_date' => $local->toDateString(),
                'notes' => $notes ?: $s->notes,
            ]);

            $activity = $s->activity_id ? LearningActivity::where('user_id', $user->id)->find($s->activity_id) : null;
            if ($activity) {
                $activity->update(['duration_minutes' => min(1440, $activity->duration_minutes + $minutes)]);
            } else {
                $categoryId = $s->category_id ?? $user->categories()->firstOrCreate(['name' => 'Focus Session'])->id;
                $activity = LearningActivity::create([
                    'user_id' => $user->id, 'category_id' => $categoryId, 'title' => $s->title,
                    'duration_minutes' => $minutes, 'activity_date' => $local->toDateString(),
                    'status' => 'completed', 'completed_at' => $now,
                ]);
                $s->activity_id = $activity->id;
            }
            $s->save();

            $durationTx = $this->xp->awardFocusSession($user, $s);
            $activityTx = $this->learning->afterSave($user, $activity->refresh());
            $txs = array_filter([$durationTx, $activityTx]);
            $earned = (int) array_sum(array_map(fn ($t) => $t->amount, $txs));
            $s->update(['xp_earned' => $earned]);

            if (filled($notes)) {
                LearningNote::create([
                    'user_id' => $user->id, 'focus_session_id' => $s->id, 'type' => 'session',
                    'title' => 'Catatan sesi: '.$s->title, 'body' => $notes, 'note_date' => $local->toDateString(),
                    'category' => $activity->category?->name,
                ]);
            }

            $levelUp = null;
            if ($txs) {
                $before = min(array_map(fn ($t) => $t->level_before, $txs));
                $after = max(array_map(fn ($t) => $t->level_after, $txs));
                $levelUp = $after > $before ? $after : null;
            }

            return ['session' => $s->refresh(), 'already' => false, 'xp_earned' => $earned, 'level_up' => $levelUp];
        });
    }

    /** @return array<string,mixed> */
    public function state(FocusSession $s): array
    {
        return [
            'id' => $s->id, 'title' => $s->title, 'status' => $s->status,
            'planned_seconds' => $s->planned_seconds, 'break_seconds' => $s->break_seconds,
            'accumulated_seconds' => $s->accumulated_seconds,
            'last_resumed_ms' => $s->last_resumed_at ? $s->last_resumed_at->getTimestamp() * 1000 : null,
            'server_now_ms' => now()->getTimestamp() * 1000,
            'activity_id' => $s->activity_id,
        ];
    }

    private function locked(User $user, FocusSession $session, callable $fn): FocusSession
    {
        return DB::transaction(function () use ($user, $session, $fn) {
            return $fn(FocusSession::where('user_id', $user->id)->lockForUpdate()->findOrFail($session->id));
        });
    }
}
