<?php

namespace App\Http\Controllers;

use App\Http\Requests\ScheduleRequest;
use App\Models\StudySchedule;
use App\Services\Presenter;
use App\Services\ScheduleService;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PlannerController extends Controller
{
    public function index(Request $request, ScheduleService $service): Response
    {
        $user = $request->user();
        $service->markMissed($user);
        $view = $request->query('view') === 'week' ? 'week' : 'day';
        $date = $this->date($request, $user->today());
        $from = $view === 'week' ? $date->startOfWeek() : $date;
        $to = $view === 'week' ? $date->endOfWeek() : $date;

        return Inertia::render('Planner/Index', [
            'view' => $view, 'date' => $date->toDateString(),
            'from' => $from->toDateString(), 'to' => $to->toDateString(),
            'schedules' => $user->schedules()->with('goal:id,name')->whereBetween('schedule_date', [$from->toDateString(), $to->toDateString()])
                ->orderBy('schedule_date')->orderBy('start_time')->get()->map(fn ($s) => Presenter::schedule($s))->all(),
            'goals' => $user->goals()->where('status', '!=', 'completed')->orderBy('name')->get(['id', 'name']),
            'today' => $user->today()->toDateString(),
        ]);
    }

    public function store(ScheduleRequest $request): RedirectResponse
    {
        $request->user()->schedules()->create($request->payload());

        return $this->ok('Jadwal ditambahkan.');
    }

    public function update(ScheduleRequest $request, StudySchedule $schedule): RedirectResponse
    {
        Gate::authorize('update', $schedule);
        $schedule->update($request->payload() + ['status' => 'upcoming']);

        return $this->ok('Jadwal diperbarui.');
    }

    public function status(Request $request, StudySchedule $schedule): RedirectResponse
    {
        Gate::authorize('update', $schedule);
        $data = $request->validate(['status' => ['required', Rule::in(['upcoming', 'completed'])]]);
        $schedule->update($data);

        return back();
    }

    public function destroy(StudySchedule $schedule): RedirectResponse
    {
        Gate::authorize('delete', $schedule);
        $schedule->delete();

        return $this->ok('Jadwal dihapus.');
    }

    private function date(Request $request, CarbonImmutable $fallback): CarbonImmutable
    {
        $v = $request->query('date');

        return is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v) && strtotime($v) ? CarbonImmutable::parse($v, $fallback->timezone) : $fallback;
    }
}
