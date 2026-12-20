<?php

namespace App\Http\Controllers;

use App\Models\XpTransaction;
use Illuminate\Http\RedirectResponse;

abstract class Controller
{
    protected function ok(string $message): RedirectResponse
    {
        return back()->with('success', $message);
    }

    protected function flashLevelUp(?XpTransaction $tx): void
    {
        if ($tx && $tx->level_after > $tx->level_before) {
            session()->flash('level_up', $tx->level_after);
        }
    }
}
