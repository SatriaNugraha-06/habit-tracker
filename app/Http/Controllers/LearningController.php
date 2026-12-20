<?php

namespace App\Http\Controllers;

use App\Http\Requests\ActivityRequest;
use App\Models\LearningActivity;
use App\Services\LearningService;
use App\Services\Presenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class LearningController extends Controller
{
    public function __construct(private LearningService $learning) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $f = $request->only('q', 'category_id', 'status', 'from', 'to');

        $activities = $user->activities()->with('category:id,name', 'goal:id,name')
            ->when($f['q'] ?? null, fn ($q, $v) => $q->where(fn ($w) => $w->where('title', 'like', "%{$v}%")->orWhere('topic', 'like', "%{$v}%")))
            ->when($f['category_id'] ?? null, fn ($q, $v) => $q->where('category_id', $v))
            ->when($f['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
            ->when($f['from'] ?? null, fn ($q, $v) => $q->where('activity_date', '>=', $v))
            ->when($f['to'] ?? null, fn ($q, $v) => $q->where('activity_date', '<=', $v))
            ->orderByDesc('activity_date')->orderByDesc('id')
            ->paginate(12)->withQueryString()->through(fn ($a) => Presenter::activity($a));

        return Inertia::render('Learning/Index', [
            'activities' => $activities,
            'filters' => (object) $f,
            'categories' => $user->categories()->orderBy('id')->get(['id', 'name']),
            'goals' => $user->goals()->where('status', '!=', 'completed')->orderBy('name')->get(['id', 'name']),
            'today' => $user->today()->toDateString(),
        ]);
    }

    public function store(ActivityRequest $request): RedirectResponse
    {
        $user = $request->user();
        $activity = $user->activities()->create($request->validated());
        $this->flashLevelUp($this->learning->afterSave($user, $activity));

        return $this->ok('Aktivitas belajar ditambahkan.');
    }

    public function update(ActivityRequest $request, LearningActivity $activity): RedirectResponse
    {
        Gate::authorize('update', $activity);
        $previousGoal = $activity->goal_id;
        $activity->update($request->validated());
        $this->flashLevelUp($this->learning->afterSave($request->user(), $activity->refresh(), $previousGoal));

        return $this->ok('Aktivitas diperbarui.');
    }

    public function destroy(Request $request, LearningActivity $activity): RedirectResponse
    {
        Gate::authorize('delete', $activity);
        $goalId = $activity->goal_id;
        $activity->delete();
        $this->learning->recalculateGoals($request->user(), [$goalId], 'Aktivitas dihapus');

        return $this->ok('Aktivitas dihapus.');
    }
}
