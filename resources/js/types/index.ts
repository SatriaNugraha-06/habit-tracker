export interface Level {
    xp: number;
    level: number;
    current_floor: number;
    next_threshold: number;
    into_level: number;
    needed: number;
    progress: number;
}

export interface FocusResult {
    title: string;
    actual_seconds: number;
    xp_earned: number;
    break_seconds: number;
}

export interface Shared {
    auth: { user: { id: number; name: string; email: string; timezone: string } | null };
    app: { theme: 'light' | 'dark' | 'system'; xp: Level; unread: number; today: string } | null;
    flash: { success?: string | null; error?: string | null; level_up?: number | null; focus_result?: FocusResult | null };
    [key: string]: unknown;
}

export interface Option { id: number; name: string }

export interface Activity {
    id: number; title: string; description: string | null; topic: string | null; duration_minutes: number;
    activity_date: string; status: 'planned' | 'in_progress' | 'completed';
    category_id: number; category: string | null; goal_id: number | null; goal: string | null;
}

export interface Paginated<T> {
    data: T[]; current_page: number; last_page: number; total: number;
    next_page_url: string | null; prev_page_url: string | null;
}

export interface HabitToday {
    id: number; name: string; category: string | null; frequency: 'daily' | 'weekly' | 'days';
    target_value: number; target_unit: string | null; weekly_target: number | null; week_done: number;
    value: number; completed: boolean; due: boolean;
}

export interface Goal {
    id: number; type: 'learning' | 'personal'; name: string; description: string | null; category: string | null;
    target_value: number; current_value: number; unit: string; auto_source: 'manual' | 'activities' | 'minutes';
    start_date: string; deadline: string | null; status: 'not_started' | 'in_progress' | 'completed'; percent: number;
    milestones?: { id: number; title: string; is_done: boolean }[];
    logs?: { id: number; delta: number; value_after: number; note: string | null; source_type: string; at: string }[];
}

export interface Schedule {
    id: number; title: string; topic: string | null; schedule_date: string; start_time: string; end_time: string;
    status: 'upcoming' | 'completed' | 'missed'; goal_id: number | null; goal: string | null;
}

export interface DailyGoal {
    indicators: { key: string; label: string; current: number; target: number; unit: string; ratio: number }[];
    ratio: number | null;
    achieved: boolean;
}

export interface Insight { key: string; tone: 'good' | 'warn' | 'neutral'; text: string; basis: string }
export interface SeriesPoint { date: string; minutes: number }
