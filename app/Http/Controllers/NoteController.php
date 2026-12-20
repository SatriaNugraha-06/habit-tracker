<?php

namespace App\Http\Controllers;

use App\Http\Requests\NoteRequest;
use App\Models\LearningNote;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class NoteController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $f = $request->only('q', 'type');

        $notes = $user->notes()->with('session:id,title')
            ->when($f['q'] ?? null, fn ($q, $v) => $q->where(fn ($w) => $w->where('title', 'like', "%{$v}%")->orWhere('body', 'like', "%{$v}%")))
            ->when($f['type'] ?? null, fn ($q, $v) => $q->where('type', $v))
            ->orderByDesc('note_date')->orderByDesc('id')->paginate(12)->withQueryString()
            ->through(fn (LearningNote $n) => [
                'id' => $n->id, 'type' => $n->type, 'title' => $n->title, 'body' => $n->body, 'category' => $n->category,
                'note_date' => $n->note_date, 'focus_session_id' => $n->focus_session_id, 'session' => $n->session?->title,
            ]);

        return Inertia::render('Notes/Index', [
            'notes' => $notes, 'filters' => (object) $f, 'today' => $user->today()->toDateString(),
            'sessions' => $user->focusSessions()->where('status', 'completed')->latest('ended_at')->limit(30)->get(['id', 'title', 'session_date']),
        ]);
    }

    public function store(NoteRequest $request): RedirectResponse
    {
        $request->user()->notes()->create($this->payload($request));

        return $this->ok('Catatan disimpan.');
    }

    public function update(NoteRequest $request, LearningNote $note): RedirectResponse
    {
        Gate::authorize('update', $note);
        $note->update($this->payload($request));

        return $this->ok('Catatan diperbarui.');
    }

    public function destroy(LearningNote $note): RedirectResponse
    {
        Gate::authorize('delete', $note);
        $note->delete();

        return $this->ok('Catatan dihapus.');
    }

    private function payload(NoteRequest $request): array
    {
        $d = $request->validated();
        $d['type'] = ! empty($d['focus_session_id']) ? 'session' : 'personal';

        return $d;
    }
}
