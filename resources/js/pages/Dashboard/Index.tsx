import { Head, Link, usePage } from '@inertiajs/react';
import { Plus, Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { HabitCheck } from '@/components/shared/habit-check';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { fmtDate, fmtMinutes, greeting } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Activity, DailyGoal, Goal, HabitToday, Insight, Schedule, SeriesPoint, Shared } from '@/types';

interface Props {
    stats: {
        total_minutes: number;
        today_minutes: number;
        week_minutes: number;
        streak: { current: number; longest: number; studied_today: boolean };
    };
    daily_goal: DailyGoal;
    habits: HabitToday[];
    goals: Goal[];
    schedule: Schedule[];
    recent: Activity[];
    weekly_chart: SeriesPoint[];
    insights: Insight[];
}

const statusTone = { upcoming: 'info', completed: 'success', missed: 'danger' } as const;
const statusLabel = { upcoming: 'Akan datang', completed: 'Selesai', missed: 'Terlewat' } as const;

/*
 * Hierarki visual: Daily Focus (satu-satunya permukaan berbingkai) > aktivitas hari ini (judul tegas, list)
 * > statistik (label redup, angka sedang) > riwayat (baris ringkas). Jarak antar-section sengaja tidak seragam:
 * header menempel ke Daily Focus, statistik mengikutinya, blok list dipisah whitespace lebih lebar.
 */

/** Judul section berbasis list: garis tipis di bawah, aksi teks di kanan. */
function SectionHeader({
    id,
    title,
    meta,
    href,
    linkLabel,
    quiet = false,
}: {
    id: string;
    title: string;
    meta?: string;
    href: string;
    linkLabel: string;
    quiet?: boolean;
}) {
    return (
        <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2.5">
            <div className="flex min-w-0 items-baseline gap-2.5">
                <h2
                    id={id}
                    className={cn(
                        'font-heading',
                        quiet ? 'text-sm font-medium text-muted' : 'text-base font-semibold text-fg',
                    )}
                >
                    {title}
                </h2>
                {meta && <span className="text-xs font-medium tabular-nums text-muted">{meta}</span>}
            </div>
            <Link
                href={href}
                className="-my-3 inline-flex min-h-11 shrink-0 items-center rounded-base px-1 text-xs font-medium text-accent hover:underline"
            >
                {linkLabel}
            </Link>
        </div>
    );
}

/** Waktu sekarang, diperbarui tepat di setiap pergantian menit (jam tidak menampilkan detik). */
function useNow(): Date {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        const tick = () => {
            const current = new Date();
            setNow(current);
            timer = setTimeout(tick, 60_000 - (current.getSeconds() * 1000 + current.getMilliseconds()));
        };
        timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
        return () => clearTimeout(timer);
    }, []);
    return now;
}

/** Empty state list: sebab + satu aksi yang mengisinya. */
function EmptyRow({ text, href, action }: { text: string; href: string; action: string }) {
    return (
        <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4 text-sm text-muted">
            <span>{text}</span>
            <Link href={href} className="-my-3 inline-flex min-h-11 items-center font-medium text-accent hover:underline">
                {action}
            </Link>
        </p>
    );
}

export default function Dashboard({ stats, daily_goal, habits, schedule, recent }: Props) {
    const { auth, app } = usePage<Shared>().props;
    const tz = auth.user?.timezone ?? 'UTC';
    const firstName = auth.user?.name.split(' ')[0] ?? '';
    const now = useNow();
    const today = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: tz,
    });
    const clock = now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: tz,
        timeZoneName: 'short',
    });
    const xp = app?.xp ?? null;
    const doneHabits = habits.filter((h) => h.completed).length;
    const doneSchedule = schedule.filter((s) => s.status === 'completed').length;
    const recentItems = recent.slice(0, 3);

    const minutesGoal = daily_goal.indicators.find((i) => i.key === 'minutes');
    const otherIndicators = daily_goal.indicators.filter((i) => i.key !== 'minutes');
    const hasDailyGoal = daily_goal.indicators.length > 0;
    const targetMinutes = minutesGoal?.target ?? null;
    const currentMinutes = minutesGoal?.current ?? stats.today_minutes;
    const remainingMinutes = targetMinutes !== null ? Math.max(0, targetMinutes - currentMinutes) : null;
    const focusPercent = Math.min(100, Math.round((minutesGoal ? minutesGoal.ratio : (daily_goal.ratio ?? 0)) * 100));
    const goalReached = minutesGoal ? remainingMinutes === 0 : daily_goal.achieved;

    return (
        <div className="pb-6">
            <Head title="Dashboard" />

            {/* A. Welcome header: orientasi, bukan elemen terbesar. */}
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                    <h1 className="font-heading text-xl font-semibold tracking-tight text-fg sm:text-2xl">
                        {greeting(tz, now)}
                        {firstName && `, ${firstName}`}
                    </h1>
                    <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm text-muted">
                        <span>{today}</span>
                        <span aria-hidden>·</span>
                        <time dateTime={now.toISOString()} className="font-medium tabular-nums text-fg">
                            {clock}
                        </time>
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex">
                    <Button asChild>
                        <Link href="/focus">
                            <Timer className="size-4" aria-hidden />
                            Start Focus
                        </Link>
                    </Button>
                    <Button asChild variant="secondary">
                        <Link href="/learning">
                            <Plus className="size-4" aria-hidden />
                            Log Learning
                        </Link>
                    </Button>
                </div>
            </header>

            {/* B. Daily Focus: satu-satunya card, karena ini jawaban utama "sudah sejauh apa hari ini". */}
            <section
                aria-labelledby="daily-focus-heading"
                className="mt-6 rounded-base border border-line bg-card px-5 py-6 sm:px-8 sm:py-7"
            >
                <h2 id="daily-focus-heading" className="font-heading text-sm font-medium text-muted">
                    Today&apos;s Learning Goal
                </h2>

                {hasDailyGoal ? (
                    <>
                        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                            <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                                <span className="font-heading text-3xl font-semibold tracking-tight tabular-nums text-fg sm:text-4xl">
                                    {fmtMinutes(currentMinutes)}
                                </span>
                                <span className="text-sm tabular-nums text-muted">
                                    {targetMinutes !== null
                                        ? `dari target ${fmtMinutes(targetMinutes)}`
                                        : 'belajar hari ini'}
                                </span>
                            </p>
                            <p className="text-sm tabular-nums text-muted">
                                <span className="font-heading text-2xl font-semibold text-fg">{focusPercent}%</span>{' '}
                                {goalReached ? 'tercapai, target selesai' : 'tercapai'}
                            </p>
                        </div>

                        <Progress className="mt-5 h-2" value={focusPercent} label="Progres target belajar hari ini" />

                        {targetMinutes !== null ? (
                            <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-4 sm:max-w-md">
                                <div>
                                    <dt className="text-xs text-muted">Target</dt>
                                    <dd className="mt-0.5 text-sm font-medium tabular-nums text-fg">
                                        {fmtMinutes(targetMinutes)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-muted">Tercapai</dt>
                                    <dd className="mt-0.5 text-sm font-medium tabular-nums text-fg">
                                        {fmtMinutes(currentMinutes)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-muted">Sisa</dt>
                                    <dd className="mt-0.5 text-sm font-medium tabular-nums text-fg">
                                        {remainingMinutes ? fmtMinutes(remainingMinutes) : 'Selesai'}
                                    </dd>
                                </div>
                            </dl>
                        ) : (
                            <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
                                Target durasi belajar belum diatur.{' '}
                                <Link href="/settings" className="font-medium text-accent hover:underline">
                                    Atur di Settings
                                </Link>
                            </p>
                        )}

                        {otherIndicators.length > 0 && (
                            <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs tabular-nums text-muted">
                                {otherIndicators.map((ind) => (
                                    <span key={ind.key}>
                                        {ind.label}{' '}
                                        <span className="font-medium text-fg">
                                            {ind.current}/{ind.target}
                                        </span>{' '}
                                        {ind.unit}
                                    </span>
                                ))}
                            </p>
                        )}
                    </>
                ) : (
                    <div className="mt-2">
                        <p className="font-heading text-xl font-semibold text-fg">Belum ada target harian</p>
                        <p className="mt-1.5 max-w-prose text-sm text-muted">
                            Hari ini kamu sudah belajar{' '}
                            <span className="font-medium tabular-nums text-fg">{fmtMinutes(stats.today_minutes)}</span>.
                            Tentukan target durasi, sesi fokus, atau habit harian agar progresnya terukur di sini.{' '}
                            <Link href="/settings" className="font-medium text-accent hover:underline">
                                Atur di Settings
                            </Link>
                        </p>
                    </div>
                )}
            </section>

            {/* C. Quick Statistics: sekunder, label redup dan angka ukuran sedang, tanpa card. */}
            <section aria-labelledby="stats-heading" className="mt-8">
                <SectionHeader id="stats-heading" title="Ringkasan" href="/analytics" linkLabel="Lihat Analytics" quiet />
                <dl className="grid grid-cols-2 sm:grid-cols-3">
                    <div className="py-4 pr-4 sm:pr-6">
                        <dt className="text-xs text-muted">Study Time Today</dt>
                        <dd className="mt-1 font-heading text-lg font-semibold tabular-nums text-fg">
                            {fmtMinutes(stats.today_minutes)}
                        </dd>
                        <dd className="text-xs tabular-nums text-muted">Minggu ini {fmtMinutes(stats.week_minutes)}</dd>
                    </div>

                    <div className="border-l border-line py-4 pl-4 sm:px-6">
                        <dt className="text-xs text-muted">Current Study Streak</dt>
                        <dd className="mt-1 font-heading text-lg font-semibold tabular-nums text-fg">
                            {stats.streak.current} hari
                        </dd>
                        <dd className="text-xs text-muted">
                            {!stats.streak.studied_today && stats.streak.current > 0
                                ? 'Belajar hari ini untuk menjaga streak'
                                : `Terpanjang ${stats.streak.longest} hari`}
                        </dd>
                    </div>

                    <div className="col-span-2 border-t border-line py-4 sm:col-span-1 sm:border-t-0 sm:border-l sm:pl-6">
                        <dt className="text-xs text-muted">Level &amp; XP Progress</dt>
                        {xp ? (
                            <>
                                <dd className="mt-1 flex items-baseline justify-between gap-2">
                                    <span className="font-heading text-lg font-semibold tabular-nums text-fg">
                                        Level {xp.level}
                                    </span>
                                    <span className="text-xs tabular-nums text-muted">{xp.xp} XP total</span>
                                </dd>
                                <dd className="mt-1.5">
                                    <Progress value={xp.progress * 100} className="h-1.5" label="Progres XP ke level berikutnya" />
                                    <p className="mt-1 text-xs tabular-nums text-muted">
                                        {xp.into_level}/{xp.needed} XP ke level {xp.level + 1}
                                    </p>
                                </dd>
                            </>
                        ) : (
                            <dd className="mt-1 text-sm text-muted">Data XP belum tersedia.</dd>
                        )}
                    </div>
                </dl>
            </section>

            {/* D. Today's Activities: prioritas kedua, judul tegas dan list bergaris tipis. */}
            <section aria-label="Aktivitas hari ini" className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-12">
                <div>
                    <SectionHeader
                        id="habits-heading"
                        title="Today's Habits"
                        meta={habits.length > 0 ? `${doneHabits}/${habits.length} selesai` : undefined}
                        href="/habits"
                        linkLabel="Kelola"
                    />
                    {habits.length === 0 ? (
                        <EmptyRow text="Tidak ada habit yang dijadwalkan hari ini." href="/habits" action="Atur habit" />
                    ) : (
                        <ul aria-labelledby="habits-heading" className="divide-y divide-line">
                            {habits.map((h) => {
                                const detail =
                                    h.frequency === 'weekly'
                                        ? `${h.week_done}/${h.weekly_target} minggu ini`
                                        : h.category;
                                return (
                                    <li key={h.id} className="flex items-center gap-3 py-2.5">
                                        <HabitCheck habit={h} />
                                        <div className="min-w-0 flex-1">
                                            <p
                                                className={cn(
                                                    'truncate text-sm font-medium transition-colors',
                                                    h.completed ? 'text-muted line-through' : 'text-fg',
                                                )}
                                            >
                                                {h.name}
                                            </p>
                                            {detail && <p className="truncate text-xs tabular-nums text-muted">{detail}</p>}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                <div>
                    <SectionHeader
                        id="schedule-heading"
                        title="Today's Schedule"
                        meta={schedule.length > 0 ? `${doneSchedule}/${schedule.length} selesai` : undefined}
                        href="/planner"
                        linkLabel="Planner"
                    />
                    {schedule.length === 0 ? (
                        <EmptyRow text="Belum ada jadwal belajar hari ini." href="/planner" action="Tambah jadwal" />
                    ) : (
                        <ul aria-labelledby="schedule-heading" className="divide-y divide-line">
                            {schedule.map((s) => (
                                <li key={s.id} className="grid grid-cols-[3.25rem_1fr_auto] items-center gap-3 py-3 sm:gap-4">
                                    <p className="text-xs leading-tight tabular-nums text-muted">
                                        <span className="block font-medium text-fg">{s.start_time}</span>
                                        <span className="block">{s.end_time}</span>
                                    </p>
                                    <div className="min-w-0">
                                        <p
                                            className={cn(
                                                'truncate text-sm font-medium',
                                                s.status === 'upcoming' ? 'text-fg' : 'text-muted',
                                            )}
                                        >
                                            {s.title}
                                        </p>
                                        {(s.goal ?? s.topic) && (
                                            <p className="truncate text-xs text-muted">{s.goal ?? s.topic}</p>
                                        )}
                                    </div>
                                    <Badge tone={statusTone[s.status]}>{statusLabel[s.status]}</Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>

            {/* E. Recent Learning Activities: maksimal 3, baris ringkas seperti tabel di desktop. */}
            <section aria-labelledby="recent-learning-heading" className="mt-12">
                <SectionHeader
                    id="recent-learning-heading"
                    title="Recent Learning Activities"
                    href="/learning"
                    linkLabel="View All"
                />
                {recentItems.length === 0 ? (
                    <EmptyRow text="Belum ada aktivitas belajar yang tercatat." href="/learning" action="Catat sekarang" />
                ) : (
                    <ul className="divide-y divide-line">
                        {recentItems.map((a) => (
                            <li
                                key={a.id}
                                className="flex items-center justify-between gap-4 py-3 sm:grid sm:grid-cols-[minmax(0,1fr)_10rem_7rem_4.5rem]"
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-fg">{a.title}</p>
                                    <p className="truncate text-xs text-muted sm:hidden">
                                        {[a.category, fmtDate(a.activity_date)].filter(Boolean).join(' · ')}
                                    </p>
                                </div>
                                <p className="hidden truncate text-sm text-muted sm:block">{a.category}</p>
                                <p className="hidden text-sm tabular-nums text-muted sm:block">{fmtDate(a.activity_date)}</p>
                                <p className="shrink-0 text-right text-sm font-medium tabular-nums text-fg">
                                    {fmtMinutes(a.duration_minutes)}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}
