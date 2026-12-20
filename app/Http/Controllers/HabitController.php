<?php

namespace App\Http\Controllers;

use App\Http\Requests\HabitRequest;
use App\Models\Habit;
use App\Models\HabitLog;
use App\Services\HabitService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HabitController extends Controller
{
    public function __construct(private HabitService $habits) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $today = $user->today();
        $byId = collect($this->habits->listFor($user, $today))->keyBy('id');

        $items = $user->habits()->orderBy('name')->get()->map(function (Habit $h) use ($byId, $user, $today) {
            $logs = $this->habits->logs($h, $today->subDays(13)->toDateString(), $today->toDateString());
            $history = [];
            for ($d = $today->subDays(13); $d->lte($today); $d = $d->addDay()) {
                $history[] = [
                    'date' => $d->toDateString(), 'scheduled' => $this->habits->isScheduled($h, $d),
                    'done' => $this->habits->isDone($h, $logs[$d->toDateString()] ?? 0),
                ];
            }
            $today_state = $byId[$h->id] ?? ['value' => 0, 'completed' => false, 'due' => false, 'week_done' => 0];

            return [
                'id' => $h->id, 'name' => $h->name, 'description' => $h->description, 'category' => $h->category,
                'frequency' => $h->frequency, 'weekly_target' => $h->weekly_target, 'days' => $h->days ?? [],
                'target_value' => $h->target_value, 'target_unit' => $h->target_unit,
                'reminder_time' => $h->reminder_time ? substr((string) $h->reminder_time, 0, 5) : null,
                'start_date' => $h->start_date,
                'value' => $today_state['value'], 'completed' => $today_state['completed'],
                'due' => $today_state['due'], 'week_done' => $today_state['week_done'],
                'streak' => $this->habits->streak($h, $user),
                'rate_30' => $this->habits->completionRate($h, $user, 30),
                'history' => $history,
            ];
        })->all();

        return Inertia::render('Habits/Index', ['habits' => $items, 'today' => $today->toDateString()]);
    }

    public function store(HabitRequest $request): RedirectResponse
    {
        $request->user()->habits()->create($request->payload());

        return $this->ok('Habit dibuat.');
    }

    public function update(HabitRequest $request, Habit $habit): RedirectResponse
    {
        Gate::authorize('update', $habit);
        $habit->update($request->payload());

        return $this->ok('Habit diperbarui.');
    }

    public function destroy(Habit $habit): RedirectResponse
    {
        Gate::authorize('delete', $habit);
        $habit->delete();

        return $this->ok('Habit dihapus.');
    }

    /** Catat / batalkan penyelesaian habit pada satu tanggal (value 0 = hapus log). */
    public function log(Request $request, Habit $habit): RedirectResponse
    {
        Gate::authorize('update', $habit);
        $today = $request->user()->today()->toDateString();
        $data = $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d', 'before_or_equal:'.$today, 'after_or_equal:'.substr((string) $habit->start_date, 0, 10)],
            'value' => ['nullable', 'integer', 'min:0', 'max:1000000'],
        ]);
        $date = $data['date'] ?? $today;
        $value = (int) ($data["value"] ?? $habit->target_value);

        if ($value === 0) {
            HabitLog::where('habit_id', $habit->id)->where('log_date', $date)->delete();
        } else {
            HabitLog::updateOrCreate(['habit_id' => $habit->id, 'log_date' => $date], ['user_id' => $habit->user_id, 'value' => $value]);
        }

        return back();
    }
}
