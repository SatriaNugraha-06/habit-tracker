<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\XpTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LearningXpTest extends TestCase
{
    use RefreshDatabase;

    private function payload(User $u, array $over = []): array
    {
        return $over + ['title' => 'Belajar Laravel', 'category_id' => $u->categories()->first()->id, 'duration_minutes' => 30, 'activity_date' => '2025-03-10', 'status' => 'completed'];
    }

    public function test_validation_rejects_bad_input(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u)->post('/learning', $this->payload($u, ['title' => '', 'duration_minutes' => -1, 'status' => 'x']))
            ->assertSessionHasErrors(['title', 'duration_minutes', 'status']);
    }

    public function test_completing_activity_awards_bonus_exactly_once(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u)->post('/learning', $this->payload($u))->assertRedirect();
        $activity = $u->activities()->first();
        $this->assertSame(20, (int) XpTransaction::where('user_id', $u->id)->sum('amount'));

        // edit berulang & ubah status bolak-balik tidak boleh menggandakan XP
        $this->put("/learning/{$activity->id}", $this->payload($u, ['status' => 'in_progress']));
        $this->put("/learning/{$activity->id}", $this->payload($u, ['status' => 'completed']));
        $this->put("/learning/{$activity->id}", $this->payload($u, ['status' => 'completed', 'title' => 'Diubah']));
        $this->assertSame(1, XpTransaction::where('user_id', $u->id)->count());
    }

    public function test_planned_activity_gives_no_xp(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u)->post('/learning', $this->payload($u, ['status' => 'planned']));
        $this->assertSame(0, XpTransaction::count());
    }

    public function test_goal_progress_is_derived_from_linked_activities(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u)->post('/goals', ['type' => 'learning', 'name' => 'JS', 'target_value' => 2, 'unit' => 'materi', 'auto_source' => 'activities', 'start_date' => '2025-03-01']);
        $goal = $u->goals()->first();
        $this->post('/learning', $this->payload($u, ['goal_id' => $goal->id]));
        $this->assertSame(1, $goal->refresh()->current_value);
        $this->assertSame('in_progress', $goal->status);
        $this->post('/learning', $this->payload($u, ['goal_id' => $goal->id, 'title' => 'Kedua']));
        $this->assertSame('completed', $goal->refresh()->status);
        $this->delete('/learning/'.$u->activities()->first()->id);
        $this->assertSame(1, $goal->refresh()->current_value);
    }

    public function test_manual_goal_progress_cannot_go_negative(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u)->post('/goals', ['type' => 'personal', 'name' => 'Baca', 'target_value' => 10, 'unit' => 'buku', 'auto_source' => 'manual', 'start_date' => '2025-03-01']);
        $goal = $u->goals()->first();
        $this->post("/goals/{$goal->id}/progress", ['delta' => 3]);
        $this->post("/goals/{$goal->id}/progress", ['delta' => -99]);
        $this->assertSame(0, $goal->refresh()->current_value);
    }
}
