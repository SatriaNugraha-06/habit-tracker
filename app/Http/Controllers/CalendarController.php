<?php

namespace App\Http\Controllers;

use App\Services\HabitService;
use App\Services\ScheduleService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    public function index(Request $request, ScheduleService $schedules): Response
    {
        $user = $request->user();
        $schedules->markMissed($user);
        $view = in_array($request->query('view'), ['month', 'week', 'day'], true) ? $request->query('view') : 'month';
        $v = $request->query('date');
        $date = is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v) && strtotime($v) ? CarbonImmutable::parse($v, $user->tz()) : $user->today();

        [$from, $to] = match ($view) {
            'day' => [$date, $date],
            'week' => [$date->startOfWeek(), $date->endOfWeek()],
            default => [$date->startOfMonth()->startOfWeek(), $date->endOfMonth()->endOfWeek()],
        };
        $a = $from->toDateString();
        $b = $to->toDateString();
        $days = [];
        $slot = function (string $d) use (&$days) {
            $d = substr($d, 0, 10);
            $days[$d] ??= ['minutes' => 0, 'activities' => [], 'schedules' => [], 'habits' => [], 'goals' => []];

            return $d;
        };

        $user->activities()->with('category:id,name')->whereBetween('activity_date', [$a, $b])->orderBy('id')->get()->each(function ($x) use (&$days, $slot) {
            $d = $slot($x->activity_date);
            $days[$d]['minutes'] += $x->duration_minutes;
            $days[$d]['activities'][] = ['id' => $x->id, 'title' => $x->title, 'minutes' => $x->duration_minutes, 'status' => $x->status, 'category' => $x->category?->name];
        });
        $user->schedules()->whereBetween('schedule_date', [$a, $b])->orderBy('start_time')->get()->each(function ($x) use (&$days, $slot) {
            $d = $slot($x->schedule_date);
            $days[$d]['schedules'][] = ['id' => $x->id, 'title' => $x->title, 'time' => substr((string) $x->start_time, 0, 5).'-'.substr((string) $x->end_time, 0, 5), 'status' => $x->status];
        });
        DB::table('habit_logs as l')->join('habits as h', 'h.id', '=', 'l.habit_id')->whereNull('h.deleted_at')
            ->where('l.user_id', $user->id)->whereBetween('l.log_date', [$a, $b])->orderBy('l.id')->get(['h.name', 'h.target_value', 'l.log_date', 'l.value'])
            ->each(function ($x) use (&$days, $slot) {
                $d = $slot($x->log_date);
                $days[$d]['habits'][] = ['name' => $x->name, 'value' => (int) $x->value, 'done' => (int) $x->value >= (int) $x->target_value];
            });
        $user->goals()->whereBetween('deadline', [$a, $b])->get()->each(function ($x) use (&$days, $slot) {
            $d = $slot($x->deadline);
            $days[$d]['goals'][] = ['id' => $x->id, 'name' => $x->name, 'kind' => 'deadline', 'status' => $x->status];
        });
        DB::table('goal_logs as l')->join('goals as g', 'g.id', '=', 'l.goal_id')->whereNull('g.deleted_at')->where('l.user_id', $user->id)
            ->whereBetween(DB::raw('date(l.created_at)'), [$a, $b])->get(['g.name', 'l.delta', 'l.created_at'])->each(function ($x) use (&$days, $slot, $user) {
                $d = $slot(CarbonImmutable::parse($x->created_at, 'UTC')->setTimezone($user->tz())->toDateString());
                $days[$d]['goals'][] = ['name' => $x->name, 'kind' => 'progress', 'delta' => (int) $x->delta];
            });

        return Inertia::render('Calendar/Index', [
            'view' => $view, 'date' => $date->toDateString(), 'from' => $a, 'to' => $b,
            'days' => (object) $days, 'today' => $user->today()->toDateString(),
        ]);
    }
}
