<?php

namespace App\Http\Controllers;

use App\Services\AnalyticsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller
{
    public function __invoke(Request $request, AnalyticsService $analytics): Response
    {
        $s = $analytics->summary($request->user());
        $s['heatmap'] = (object) $s['heatmap'];

        return Inertia::render('Analytics/Index', [
            'analytics' => $s,
            'xp_history' => $request->user()->xpTransactions()->latest('occurred_at')->latest('id')->limit(15)->get()->map(fn ($t) => [
                'id' => $t->id, 'amount' => $t->amount, 'description' => $t->description,
                'level_after' => $t->level_after, 'at' => $t->occurred_at->toIso8601String(),
            ]),
            'today' => $request->user()->today()->toDateString(),
        ]);
    }
}
