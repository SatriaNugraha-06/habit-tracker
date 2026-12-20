<?php

namespace Tests\Feature;

use App\Models\Habit;
use App\Models\User;
use App\Services\HabitService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class HabitTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_days_habit_streak_skips_unscheduled_days(): void
    {
        Carbon::setTestNow('2025-03-12 02:00:00'); // Rabu 09:00 WIB
        $u = User::factory()->create();
        $h = $u->habits()->create(['name' => 'Gym', 'frequency' => 'days', 'days' => [1, 3, 5], 'target_value' => 1, 'start_date' => '2025-03-03']);
        foreach (['2025-03-03', '2025-03-05', '2025-03-07', '2025-03-10', '2025-03-12'] as $d) {
            $this->actingAs($u)->post("/habits/{$h->id}/log", ['date' => $d])->assertRedirect();
        }
        $s = app(HabitService::class)->streak($h, $u);
        $this->assertSame([5, 5, 'hari'], [$s['current'], $s['longest'], $s['unit']]);
    }

    public function test_missing_scheduled_day_breaks_streak_but_today_has_grace(): void
    {
        Carbon::setTestNow('2025-03-12 02:00:00');
        $u = User::factory()->create();
        $h = $u->habits()->create(['name' => 'Baca', 'frequency' => 'daily', 'target_value' => 1, 'start_date' => '2025-03-08']);
        foreach (['2025-03-08', '2025-03-09', '2025-03-11'] as $d) {
            $this->actingAs($u)->post("/habits/{$h->id}/log", ['date' => $d]);
        }
        $s = app(HabitService::class)->streak($h, $u); // 10 Mar kosong, 12 Mar belum dicatat (masa tenggang)
        $this->assertSame([1, 2], [$s['current'], $s['longest']]);
    }

    public function test_weekly_habit_and_numeric_target(): void
    {
        Carbon::setTestNow('2025-03-07 02:00:00'); // Jumat, minggu 3-9 Maret
        $u = User::factory()->create();
        $h = $u->habits()->create(['name' => 'Baca', 'frequency' => 'weekly', 'weekly_target' => 2, 'target_value' => 20, 'target_unit' => 'halaman', 'start_date' => '2025-03-03']);
        $this->actingAs($u)->post("/habits/{$h->id}/log", ['date' => '2025-03-04', 'value' => 20]);
        $this->post("/habits/{$h->id}/log", ['date' => '2025-03-06', 'value' => 10]); // belum mencapai 20
        $this->post("/habits/{$h->id}/log", ['date' => '2025-03-07', 'value' => 25]);
        $svc = app(HabitService::class);
        $this->assertSame(2, collect($svc->listFor($u, $u->today()))->first()['week_done']);
        $this->assertSame(1, $svc->streak($h, $u)['current']);
        $this->post("/habits/{$h->id}/log", ['date' => '2025-03-07', 'value' => 0]); // batalkan
        $this->assertSame(1, collect($svc->listFor($u, $u->today()))->first()['week_done']);
    }

    public function test_cannot_log_future_or_foreign_habit(): void
    {
        Carbon::setTestNow('2025-03-12 02:00:00');
        $u = User::factory()->create();
        $h = $u->habits()->create(['name' => 'X', 'frequency' => 'daily', 'target_value' => 1, 'start_date' => '2025-03-01']);
        $this->actingAs($u)->post("/habits/{$h->id}/log", ['date' => '2025-03-20'])->assertSessionHasErrors('date');
        $this->actingAs(User::factory()->create())->post("/habits/{$h->id}/log", [])->assertForbidden();
    }

    public function test_habit_validation_requires_days_for_days_frequency(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u)->post('/habits', ['name' => 'X', 'frequency' => 'days', 'target_value' => 1])->assertSessionHasErrors('days');
        $this->post('/habits', ['name' => 'X', 'frequency' => 'weekly', 'target_value' => 1])->assertSessionHasErrors('weekly_target');
        $this->post('/habits', ['name' => 'Ok', 'frequency' => 'daily', 'target_value' => 1])->assertRedirect();
        $this->assertSame(1, Habit::count());
    }
}
