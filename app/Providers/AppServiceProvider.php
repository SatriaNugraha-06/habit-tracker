<?php

namespace App\Providers;

use App\Models\FocusSession;
use App\Models\Goal;
use App\Models\Habit;
use App\Models\LearningActivity;
use App\Models\LearningNote;
use App\Models\StudySchedule;
use App\Models\UserNotification;
use App\Policies\OwnedPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        foreach ([LearningActivity::class, Habit::class, Goal::class, StudySchedule::class,
            FocusSession::class, LearningNote::class, UserNotification::class] as $model) {
            Gate::policy($model, OwnedPolicy::class);
        }
    }
}
