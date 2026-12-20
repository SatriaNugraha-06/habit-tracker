<?php

namespace App\Http\Controllers;

use App\Models\UserNotification;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(Request $request, NotificationService $service): Response
    {
        $user = $request->user();
        $service->sync($user);

        return Inertia::render('Notifications/Index', [
            'notifications' => $service->visible($user)->orderByDesc('remind_at')->limit(100)->get()->map(fn ($n) => [
                'id' => $n->id, 'type' => $n->type, 'title' => $n->title, 'body' => $n->body, 'link' => $n->link,
                'remind_at' => $n->remind_at->toIso8601String(), 'read' => $n->read_at !== null,
            ]),
            'snoozed' => $user->appNotifications()->where('snoozed_until', '>', now())->count(),
        ]);
    }

    public function read(UserNotification $notification): RedirectResponse
    {
        Gate::authorize('update', $notification);
        $notification->update(['read_at' => now()]);

        return back();
    }

    public function readAll(Request $request): RedirectResponse
    {
        $request->user()->appNotifications()->whereNull('read_at')->update(['read_at' => now()]);

        return $this->ok('Semua notifikasi ditandai dibaca.');
    }

    public function snooze(Request $request, UserNotification $notification): RedirectResponse
    {
        Gate::authorize('update', $notification);
        $data = $request->validate(['minutes' => ['required', 'integer', Rule::in([10, 60, 240, 1440])]]);
        $notification->update(['snoozed_until' => now()->addMinutes($data['minutes']), 'read_at' => null]);

        return $this->ok('Pengingat ditunda.');
    }

    public function destroy(UserNotification $notification): RedirectResponse
    {
        Gate::authorize('delete', $notification);
        $notification->delete();

        return back();
    }
}
