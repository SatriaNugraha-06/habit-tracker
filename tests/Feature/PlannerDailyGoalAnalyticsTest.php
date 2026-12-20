<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\AnalyticsService;
use App\Services\DailyGoalService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class PlannerDailyGoalAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_schedule_conflict_is_rejected_but_adjacent_is_allowed(): void
    {
        $u = User::factory()->create();
        $base = ['title' => 'A', 'schedule_date' => '2025-03-10', 'start_time' => '09:00', 'end_time' => '10:00'];
        $this->actingAs($u)->post('/planner', $base)->assertRedirect();
        $this->post('/planner', ['title' => 'B', 'schedule_date' => '2025-03-10', 'start_time' => '09:30', 'end_time' => '10:30'])->assertSessionHasErrors('start_time');
        $this->post('/planner', ['title' => 'C', 'schedule_date' => '2025-03-10', 'start_time' => '10:00', 'end_time' => '11:00'])->assertRedirect();
        $this->post('/planner', ['title' => 'D', 'schedule_date' => '2025-03-10', 'start_time' => '12:00', 'end_time' => '11:00'])->assertSessionHasErrors('end_time');
        $id = $u->schedules()->where('title', 'A')->value('id');
        $this->put("/planner/{$id}", $base + ['topic' => 'edit'])->assertRedirect(); // tidak bentrok dengan dirinya sendiri
    }

    public function test_past_upcoming_schedule_becomes_missed(): void
    {
        Carbon::setTestNow('2025-03-10 08:00:00'); // 15:00 WIB
        $u = User::factory()->create();
        $u->schedules()->create(['title' => 'Lewat', 'schedule_date' => '2025-03-10', 'start_time' => '09:00:00', 'end_time' => '10:00:00']);
        $u->schedules()->create(['title' => 'Nanti', 'schedule_date' => '2025-03-10', 'start_time' => '20:00:00', 'end_time' => '21:00:00']);
        $this->actingAs($u)->get('/planner?date=2025-03-10');
        $this->assertSame(['missed', 'upcoming'], $u->schedules()->orderBy('start_time')->pluck('status')->all());
    }

    public function test_daily_goal_combines_indicators(): void
    {
        Carbon::setTestNow('2025-03-10 03:00:00');
        $u = User::factory()->create();
        $u->prefs()->update(['daily_minutes_target' => 60, 'daily_sessions_target' => 2]);
        $u->forgetPrefsCache();
        $u->activities()->create(['category_id' => $u->categories()->first()->id, 'title' => 'A', 'duration_minutes' => 30, 'activity_date' => '2025-03-10', 'status' => 'completed']);
        $p = app(DailyGoalService::class)->progress($u, $u->today());
        $this->assertSame(0.5, $p['indicators'][0]['ratio']);
        $this->assertSame(0.0, $p['indicators'][1]['ratio']);
        $this->assertSame(0.25, $p['ratio']);
        $this->assertFalse($p['achieved']);
    }

    public function test_insights_require_minimum_data(): void
    {
        Carbon::setTestNow('2025-03-20 03:00:00');
        $u = User::factory()->create();
        $svc = app(AnalyticsService::class);
        $this->assertSame([], $svc->insights($u)); // tanpa data: tidak ada klaim

        $cat = $u->categories()->first()->id;
        foreach ([['2025-03-18', 120], ['2025-03-19', 120], ['2025-03-10', 60]] as [$d, $m]) {
            $u->activities()->create(['category_id' => $cat, 'title' => 'x', 'duration_minutes' => $m, 'activity_date' => $d, 'status' => 'completed']);
        }
        $keys = array_column($svc->insights($u), 'key');
        $this->assertContains('week_compare', $keys); // 240 vs 60 menit
    }

    public function test_pages_render_for_logged_in_user(): void
    {
        $u = User::factory()->create();
        foreach (['/', '/learning', '/habits', '/goals', '/planner', '/focus', '/notes', '/calendar', '/analytics', '/notifications', '/settings'] as $url) {
            $this->actingAs($u)->get($url)->assertOk();
        }
    }

    public function test_settings_update_and_password_change(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u)->patch('/settings/profile', ['name' => 'Baru', 'email' => $u->email, 'timezone' => 'Asia/Makassar'])->assertRedirect();
        $this->assertSame('Asia/Makassar', $u->refresh()->timezone);
        $this->patch('/settings/profile', ['name' => 'X', 'email' => $u->email, 'timezone' => 'Mars/Olympus'])->assertSessionHasErrors('timezone');
        $this->put('/settings/password', ['current_password' => 'salah', 'password' => 'passwordbaru1', 'password_confirmation' => 'passwordbaru1'])->assertSessionHasErrors('current_password');
        $this->put('/settings/password', ['current_password' => 'password123', 'password' => 'passwordbaru1', 'password_confirmation' => 'passwordbaru1'])->assertSessionHasNoErrors();
    }
}
