<?php

namespace App\Http\Middleware;

use App\Services\NotificationService;
use App\Services\XpService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => ['user' => $user ? $user->only('id', 'name', 'email', 'timezone') : null],
            'app' => fn () => $user ? $this->appState($user) : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'level_up' => fn () => $request->session()->get('level_up'),
                'focus_result' => fn () => $request->session()->get('focus_result'),
            ],
        ];
    }

    private function appState($user): array
    {
        $notifications = app(NotificationService::class);
        $notifications->syncThrottled($user);

        return [
            'theme' => $user->prefs()->theme,
            'xp' => app(XpService::class)->summary($user),
            'unread' => $notifications->unreadCount($user),
            'today' => $user->today()->toDateString(),
        ];
    }
}
