<?php

namespace Tests\Feature;

use App\Models\LearningActivity;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login(): void
    {
        foreach (['/', '/learning', '/habits', '/goals', '/planner', '/focus', '/notes', '/calendar', '/analytics', '/notifications', '/settings'] as $url) {
            $this->get($url)->assertRedirect('/login');
        }
    }

    public function test_login_logout_and_no_public_registration(): void
    {
        $user = User::factory()->create(['email' => 'me@example.com']);
        $this->post('/login', ['email' => 'me@example.com', 'password' => 'salah'])->assertSessionHasErrors('email');
        $this->post('/login', ['email' => 'me@example.com', 'password' => 'password123'])->assertRedirect('/');
        $this->assertAuthenticatedAs($user);
        $this->post('/logout')->assertRedirect('/login');
        $this->assertGuest();
        $this->get('/register')->assertNotFound();
    }

    public function test_login_is_rate_limited(): void
    {
        User::factory()->create(['email' => 'me@example.com']);
        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', ['email' => 'me@example.com', 'password' => 'x']);
        }
        $this->post('/login', ['email' => 'me@example.com', 'password' => 'password123'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_user_cannot_touch_other_users_data(): void
    {
        [$a, $b] = [User::factory()->create(), User::factory()->create()];
        $activity = $a->activities()->create([
            'category_id' => $a->categories()->first()->id, 'title' => 'Rahasia A', 'duration_minutes' => 10,
            'activity_date' => '2025-01-01', 'status' => 'planned',
        ]);

        $this->actingAs($b)->put("/learning/{$activity->id}", [
            'title' => 'Dibajak', 'category_id' => $b->categories()->first()->id, 'duration_minutes' => 5, 'activity_date' => '2025-01-01', 'status' => 'planned',
        ])->assertForbidden();
        $this->actingAs($b)->delete("/learning/{$activity->id}")->assertForbidden();
        $this->actingAs($b)->get('/learning')->assertInertia(fn ($p) => $p->where('activities.total', 0));
        $this->assertSame('Rahasia A', LearningActivity::find($activity->id)->title);
    }

    public function test_cannot_use_other_users_category(): void
    {
        [$a, $b] = [User::factory()->create(), User::factory()->create()];
        $this->actingAs($b)->post('/learning', [
            'title' => 'X', 'category_id' => $a->categories()->first()->id, 'duration_minutes' => 5, 'activity_date' => '2025-01-01', 'status' => 'planned',
        ])->assertSessionHasErrors('category_id');
    }
}
