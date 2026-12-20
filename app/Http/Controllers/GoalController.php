<?php

namespace App\Http\Controllers;

use App\Http\Requests\GoalRequest;
use App\Models\Goal;
use App\Models\GoalMilestone;
use App\Services\GoalService;
use App\Services\Presenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class GoalController extends Controller
{
    public function __construct(private GoalService $goals) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $goals = $user->goals()->with('milestones')->orderByRaw("status = 'completed'")->orderByRaw('deadline is null')->orderBy('deadline')->get()
            ->map(fn ($g) => Presenter::goal($g, true))->all();

        return Inertia::render('Goals/Index', ['goals' => $goals, 'today' => $user->today()->toDateString()]);
    }

    public function store(GoalRequest $request): RedirectResponse
    {
        $goal = $request->user()->goals()->create($request->validated());
        $this->goals->recalculate($goal, 'Goal dibuat');

        return $this->ok('Goal dibuat.');
    }

    public function update(GoalRequest $request, Goal $goal): RedirectResponse
    {
        Gate::authorize('update', $goal);
        $goal->update($request->validated());
        $this->goals->recalculate($goal, 'Pengaturan goal diubah');

        return $this->ok('Goal diperbarui.');
    }

    public function destroy(Goal $goal): RedirectResponse
    {
        Gate::authorize('delete', $goal);
        $goal->delete();

        return $this->ok('Goal dihapus.');
    }

    /** Progres manual (hanya untuk goal bersumber manual); delta boleh negatif untuk koreksi. */
    public function progress(Request $request, Goal $goal): RedirectResponse
    {
        Gate::authorize('update', $goal);
        abort_unless($goal->auto_source === 'manual', 422, 'Progres goal ini dihitung otomatis dari aktivitas.');
        $data = $request->validate(['delta' => ['required', 'integer', 'between:-100000,100000', 'not_in:0'], 'note' => ['nullable', 'string', 'max:200']]);
        $this->goals->addManual($goal, (int) $data['delta'], $data['note'] ?? null);

        return $this->ok('Progres dicatat.');
    }

    public function storeMilestone(Request $request, Goal $goal): RedirectResponse
    {
        Gate::authorize('update', $goal);
        $data = $request->validate(['title' => ['required', 'string', 'max:150']]);
        $goal->milestones()->create($data);

        return $this->ok('Milestone ditambahkan.');
    }

    public function toggleMilestone(GoalMilestone $milestone): RedirectResponse
    {
        Gate::authorize('update', $milestone->goal);
        $done = ! $milestone->is_done;
        $milestone->update(['is_done' => $done, 'done_at' => $done ? now() : null]);

        return back();
    }

    public function destroyMilestone(GoalMilestone $milestone): RedirectResponse
    {
        Gate::authorize('update', $milestone->goal);
        $milestone->delete();

        return back();
    }
}
