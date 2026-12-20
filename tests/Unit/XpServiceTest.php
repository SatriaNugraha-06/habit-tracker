<?php

namespace Tests\Unit;

use App\Models\User;
use App\Services\XpService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class XpServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_level_curve(): void
    {
        $x = new XpService;
        foreach ([[0, 1], [99, 1], [100, 2], [299, 2], [300, 3], [600, 4], [1000, 5]] as [$xp, $lvl]) {
            $this->assertSame($lvl, $x->levelFor($xp), "xp {$xp}");
        }
        $this->assertSame(300, $x->thresholdFor(3));
    }

    public function test_award_is_idempotent_and_records_level_change(): void
    {
        $u = User::factory()->create();
        $x = app(XpService::class);
        $tx = $x->award($u, 120, 'focus_duration', 'focus_session', 7, 'tes');
        $this->assertNotNull($tx);
        $this->assertSame([1, 2], [$tx->level_before, $tx->level_after]);
        $this->assertNull($x->award($u, 120, 'focus_duration', 'focus_session', 7, 'tes'));
        $this->assertSame(120, $x->total($u));
        $this->assertNull($x->award($u, 0, 'focus_duration', 'focus_session', 8, 'nol'));
    }
}
