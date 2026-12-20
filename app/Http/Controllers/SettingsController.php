<?php

namespace App\Http\Controllers;

use App\Http\Requests\PasswordRequest;
use App\Http\Requests\PreferencesRequest;
use App\Http\Requests\ProfileRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $p = $user->prefs()->toArray();
        foreach (['habit_reminder_time', 'daily_goal_reminder_time'] as $k) {
            $p[$k] = substr((string) $p[$k], 0, 5);
        }

        return Inertia::render('Settings/Index', [
            'profile' => $user->only('name', 'email', 'timezone'),
            'prefs' => $p,
            'categories' => $user->categories()->orderBy('id')->get(['id', 'name']),
            'timezones' => \DateTimeZone::listIdentifiers(),
        ]);
    }

    public function profile(ProfileRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        return $this->ok('Profil diperbarui.');
    }

    public function password(PasswordRequest $request): RedirectResponse
    {
        $request->user()->update(['password' => $request->validated('password')]);

        return $this->ok('Password diganti.');
    }

    public function preferences(PreferencesRequest $request): RedirectResponse
    {
        $request->user()->prefs()->update($request->validated());

        return $this->ok('Preferensi disimpan.');
    }

    public function theme(Request $request): RedirectResponse
    {
        $data = $request->validate(['theme' => ['required', Rule::in(['light', 'dark', 'system'])]]);
        $request->user()->prefs()->update($data);

        return back();
    }
}
