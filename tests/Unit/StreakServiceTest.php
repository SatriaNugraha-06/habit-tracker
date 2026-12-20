<?php

namespace Tests\Unit;

use App\Services\StreakService;
use Carbon\CarbonImmutable;
use PHPUnit\Framework\TestCase;

class StreakServiceTest extends TestCase
{
    private function streak(array $dates, string $today): array
    {
        return (new StreakService)->fromDates($dates, CarbonImmutable::parse($today));
    }

    public function test_streak_counts_consecutive_days_including_today(): void
    {
        $r = $this->streak(['2025-03-08', '2025-03-09', '2025-03-10'], '2025-03-10');
        $this->assertSame([3, 3, true], [$r['current'], $r['longest'], $r['studied_today']]);
    }

    public function test_today_without_activity_does_not_break_streak(): void
    {
        $r = $this->streak(['2025-03-08', '2025-03-09'], '2025-03-10');
        $this->assertSame([2, false], [$r['current'], $r['studied_today']]);
    }

    public function test_gap_resets_current_but_keeps_longest(): void
    {
        $r = $this->streak(['2025-03-01', '2025-03-02', '2025-03-03', '2025-03-08'], '2025-03-10');
        $this->assertSame([0, 3], [$r['current'], $r['longest']]);
    }

    public function test_no_data(): void
    {
        $this->assertSame(0, $this->streak([], '2025-03-10')['current']);
    }
}
