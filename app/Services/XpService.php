<?php

namespace App\Services;

use App\Models\FocusSession;
use App\Models\LearningActivity;
use App\Models\User;
use App\Models\XpTransaction;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

/**
 * Seluruh aturan XP & level terpusat di sini.
 *
 * Kurva level: XP kumulatif untuk mencapai level L = 50 * L * (L - 1)
 *   L1 = 0, L2 = 100, L3 = 300, L4 = 600, L5 = 1000, ...
 * XP durasi = menit penuh sesi fokus tervalidasi x xp_per_minute (default 2).
 * XP aktivitas = bonus tetap xp_activity_bonus (default 20) saat aktivitas diselesaikan.
 */
class XpService
{
    public const CURVE = 50;

    public function thresholdFor(int $level): int
    {
        return self::CURVE * $level * ($level - 1);
    }

    public function levelFor(int $xp): int
    {
        return max(1, (int) floor((1 + sqrt(1 + 4 * max(0, $xp) / self::CURVE)) / 2));
    }

    public function total(User $user): int
    {
        return (int) XpTransaction::where('user_id', $user->id)->sum('amount');
    }

    /** @return array{xp:int,level:int,current_floor:int,next_threshold:int,progress:float,into_level:int,needed:int} */
    public function summary(User $user): array
    {
        $xp = $this->total($user);
        $level = $this->levelFor($xp);
        $floor = $this->thresholdFor($level);
        $next = $this->thresholdFor($level + 1);

        return [
            'xp' => $xp,
            'level' => $level,
            'current_floor' => $floor,
            'next_threshold' => $next,
            'into_level' => $xp - $floor,
            'needed' => $next - $floor,
            'progress' => round(($xp - $floor) / max(1, $next - $floor), 4),
        ];
    }

    /**
     * Memberi XP secara idempoten. Mengembalikan transaksi baru, atau null bila
     * sumber yang sama sudah pernah memberi XP (atau jumlah <= 0).
     */
    public function award(User $user, int $amount, string $reason, string $sourceType, int $sourceId, string $description): ?XpTransaction
    {
        if ($amount <= 0) {
            return null;
        }

        try {
            $tx = DB::transaction(function () use ($user, $amount, $reason, $sourceType, $sourceId, $description) {
                $before = $this->levelFor($this->total($user));

                return XpTransaction::firstOrCreate(
                    ['user_id' => $user->id, 'source_type' => $sourceType, 'source_id' => $sourceId, 'reason' => $reason],
                    [
                        'amount' => $amount,
                        'description' => $description,
                        'level_before' => $before,
                        'level_after' => $this->levelFor($this->total($user) + $amount),
                        'occurred_at' => now(),
                    ],
                );
            });
        } catch (UniqueConstraintViolationException) {
            return null; // permintaan paralel sudah memberi XP
        }

        return $tx->wasRecentlyCreated ? $tx : null;
    }

    public function durationXp(User $user, int $seconds): int
    {
        return intdiv($seconds, 60) * $user->prefs()->xp_per_minute;
    }

    public function awardFocusSession(User $user, FocusSession $session): ?XpTransaction
    {
        return $this->award(
            $user, $this->durationXp($user, (int) $session->actual_seconds), 'focus_duration',
            'focus_session', $session->id, 'Sesi fokus: '.$session->title,
        );
    }

    public function awardActivityCompletion(User $user, LearningActivity $activity): ?XpTransaction
    {
        if ($activity->status !== 'completed') {
            return null;
        }

        return $this->award(
            $user, $user->prefs()->xp_activity_bonus, 'activity_completed',
            'learning_activity', $activity->id, 'Aktivitas selesai: '.$activity->title,
        );
    }
}
