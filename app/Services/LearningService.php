<?php

namespace App\Services;

use App\Models\Goal;
use App\Models\LearningActivity;
use App\Models\User;
use App\Models\XpTransaction;
use Illuminate\Support\Facades\DB;

class LearningService
{
    public function __construct(private XpService $xp, private GoalService $goals) {}

    /** Efek samping setelah aktivitas disimpan: completed_at, XP (idempoten), dan progres goal. */
    public function afterSave(User $user, LearningActivity $activity, ?int $previousGoalId = null): ?XpTransaction
    {
        return DB::transaction(function () use ($user, $activity, $previousGoalId) {
            $done = $activity->status === 'completed';
            if ($done && ! $activity->completed_at) {
                $activity->forceFill(['completed_at' => now()])->save();
            } elseif (! $done && $activity->completed_at) {
                $activity->forceFill(['completed_at' => null])->save();
            }

            $tx = $this->xp->awardActivityCompletion($user, $activity);
            $this->recalculateGoals($user, [$activity->goal_id, $previousGoalId], 'Aktivitas: '.$activity->title);

            return $tx;
        });
    }

    /** @param array<int,int|null> $ids */
    public function recalculateGoals(User $user, array $ids, string $note): void
    {
        foreach (array_unique(array_filter($ids)) as $id) {
            if ($goal = Goal::where('user_id', $user->id)->find($id)) {
                $this->goals->recalculate($goal, $note);
            }
        }
    }
}
