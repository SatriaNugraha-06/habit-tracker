<?php

namespace App\Http\Controllers;

use App\Http\Requests\FocusStartRequest;
use App\Models\FocusSession;
use App\Services\FocusTimerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class FocusController extends Controller
{
    public function __construct(private FocusTimerService $timer) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $active = $this->timer->active($user);
        $prefs = $user->prefs();

        return Inertia::render('Focus/Index', [
            'active' => $active ? $this->timer->state($active) : null,
            'defaults' => ['focus' => $prefs->default_focus_minutes, 'break' => $prefs->default_break_minutes, 'xp_per_minute' => $prefs->xp_per_minute],
            'categories' => $user->categories()->orderBy('id')->get(['id', 'name']),
            'activities' => $user->activities()->where('status', '!=', 'completed')->orderByDesc('id')->limit(50)->get(['id', 'title', 'category_id']),
            'history' => $user->focusSessions()->where('status', 'completed')->latest('ended_at')->limit(10)->get()->map(fn ($s) => [
                'id' => $s->id, 'title' => $s->title, 'actual_seconds' => $s->actual_seconds, 'xp_earned' => $s->xp_earned,
                'session_date' => $s->session_date, 'notes' => $s->notes,
            ]),
        ]);
    }

    public function start(FocusStartRequest $request): RedirectResponse
    {
        $this->timer->start($request->user(), $request->validated());

        return back();
    }

    public function pause(Request $request, FocusSession $session): RedirectResponse
    {
        Gate::authorize('update', $session);
        $this->timer->pause($request->user(), $session);

        return back();
    }

    public function resume(Request $request, FocusSession $session): RedirectResponse
    {
        Gate::authorize('update', $session);
        $this->timer->resume($request->user(), $session);

        return back();
    }

    public function cancel(Request $request, FocusSession $session): RedirectResponse
    {
        Gate::authorize('update', $session);
        $this->timer->cancel($request->user(), $session);

        return back()->with('success', 'Sesi dibatalkan. Tidak ada XP diberikan.');
    }

    public function complete(Request $request, FocusSession $session): RedirectResponse
    {
        Gate::authorize('update', $session);
        $data = $request->validate(['notes' => ['nullable', 'string', 'max:5000']]);
        $r = $this->timer->complete($request->user(), $session, $data['notes'] ?? null);

        if (! $r['already']) {
            session()->flash('focus_result', [
                'title' => $r['session']->title, 'actual_seconds' => $r['session']->actual_seconds,
                'xp_earned' => $r['xp_earned'], 'break_seconds' => $r['session']->break_seconds,
            ]);
            if ($r['level_up']) {
                session()->flash('level_up', $r['level_up']);
            }
        }

        return back();
    }
}
