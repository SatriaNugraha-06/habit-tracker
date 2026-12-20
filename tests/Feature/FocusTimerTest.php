<?php

namespace Tests\Feature;

use App\Models\FocusSession;
use App\Models\User;
use App\Models\XpTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class FocusTimerTest extends TestCase
{
    use RefreshDatabase;

    private function start(User $u, int $minutes = 25): FocusSession
    {
        $this->actingAs($u)->post('/focus/start', ['title' => 'Belajar', 'planned_minutes' => $minutes, 'break_minutes' => 5, 'category_id' => $u->categories()->first()->id])->assertRedirect();

        return $u->focusSessions()->latest('id')->first();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_complete_awards_duration_and_activity_xp_and_is_idempotent(): void
    {
        Carbon::setTestNow('2025-03-10 03:00:00');
        $u = User::factory()->create();
        $s = $this->start($u);

        Carbon::setTestNow('2025-03-10 03:25:00');
        $this->post("/focus/{$s->id}/complete", ['notes' => 'catatan'])->assertRedirect();
        $this->post("/focus/{$s->id}/complete")->assertRedirect(); // klik ganda

        $s->refresh();
        $this->assertSame('completed', $s->status);
        $this->assertSame(1500, $s->actual_seconds);
        $this->assertSame(70, (int) XpTransaction::where('user_id', $u->id)->sum('amount')); // 25 mnt x 2 + 20 bonus
        $this->assertSame(1, $u->activities()->count());
        $this->assertSame(25, $u->activities()->first()->duration_minutes);
        $this->assertSame(1, $u->notes()->count());
    }

    public function test_pause_does_not_count_and_duration_is_capped_at_planned(): void
    {
        Carbon::setTestNow('2025-03-10 03:00:00');
        $u = User::factory()->create();
        $s = $this->start($u, 10);
        Carbon::setTestNow('2025-03-10 03:04:00');
        $this->post("/focus/{$s->id}/pause");
        Carbon::setTestNow('2025-03-10 05:00:00'); // dijeda 2 jam
        $this->post("/focus/{$s->id}/resume");
        Carbon::setTestNow('2025-03-10 08:00:00'); // lupa menyelesaikan
        $this->post("/focus/{$s->id}/complete");
        $this->assertSame(600, $s->refresh()->actual_seconds); // maksimal durasi rencana
    }

    public function test_too_short_session_cannot_be_completed_and_cancel_gives_nothing(): void
    {
        Carbon::setTestNow('2025-03-10 03:00:00');
        $u = User::factory()->create();
        $s = $this->start($u);
        Carbon::setTestNow('2025-03-10 03:00:30');
        $this->post("/focus/{$s->id}/complete")->assertSessionHasErrors('session');
        $this->post("/focus/{$s->id}/cancel");
        $this->assertSame('cancelled', $s->refresh()->status);
        $this->assertSame(0, XpTransaction::count());
        $this->assertSame(0, $u->activities()->count());
    }

    public function test_only_one_active_session_and_ownership(): void
    {
        $u = User::factory()->create();
        $s = $this->start($u);
        $this->post('/focus/start', ['title' => 'Lagi', 'planned_minutes' => 25, 'break_minutes' => 5])->assertSessionHasErrors('title');
        $other = User::factory()->create();
        $this->actingAs($other)->post("/focus/{$s->id}/complete")->assertForbidden();
    }
}
