<?php

namespace App\Http\Controllers;

use App\Services\AnalyticsService;
use App\Services\DailyGoalService;
use App\Services\HabitService;
use App\Services\Presenter;
use App\Services\ScheduleService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request, AnalyticsService $analytics, DailyGoalService $daily, HabitService $habits, ScheduleService $schedules): Response
    {
        $user = $request->user();
        $today = $user->today();
        $schedules->markMissed($user);
        $summary = $analytics->summary($user);

        return Inertia::render('Dashboard/Index', [
            'stats' => [
                'total_minutes' => $summary['total_minutes'], 'today_minutes' => $summary['today_minutes'],
                'week_minutes' => $summary['week_minutes'], 'streak' => $summary['streak'],
            ],
            'daily_goal' => $daily->progress($user, $today),
            'habits' => array_values(array_filter($habits->listFor($user, $today), fn ($h) => $h['due'])),
            'goals' => $user->goals()->where('status', '!=', 'completed')->orderByRaw('deadline is null')->orderBy('deadline')->limit(4)->get()
                ->map(fn ($g) => Presenter::goal($g))->all(),
            'schedule' => $user->schedules()->with('goal:id,name')->where('schedule_date', $today->toDateString())->orderBy('start_time')->get()
                ->map(fn ($s) => Presenter::schedule($s))->all(),
            'recent' => $user->activities()->with('category:id,name', 'goal:id,name')->orderByDesc('activity_date')->orderByDesc('id')->limit(5)->get()
                ->map(fn ($a) => Presenter::activity($a))->all(),
            'weekly_chart' => $summary['daily'],
            'insights' => array_slice($summary['insights'], 0, 3),
        ]);
    }
}
