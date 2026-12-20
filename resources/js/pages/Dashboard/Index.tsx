import { Link, usePage } from '@inertiajs/react';
import { BookOpen, CalendarPlus, CheckCircle2, Clock, Flame, Lightbulb, PlusCircle, Sparkles, Target, Timer, Trophy } from 'lucide-react';
import { HabitCheck } from '@/components/shared/habit-check';
import { BarChart } from '@/components/shared/charts';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { DAY_LABELS, fmtDate, fmtMinutes, greeting, parseDate } from '@/lib/format';
import type { Activity, DailyGoal, Goal, HabitToday, Insight, Schedule, SeriesPoint, Shared } from '@/types';

interface Props {
    stats: { total_minutes: number; today_minutes: number; week_minutes: number; streak: { current: number; longest: number; studied_today: boolean } };
    daily_goal: DailyGoal; habits: HabitToday[]; goals: Goal[]; schedule: Schedule[]; recent: Activity[];
    weekly_chart: SeriesPoint[]; insights: Insight[];
}

const statusTone = { upcoming: 'info', completed: 'success', missed: 'danger' } as const;
const statusLabel = { upcoming: 'Akan datang', completed: 'Selesai', missed: 'Terlewat', planned: 'Direncanakan', in_progress: 'Berjalan', not_started: 'Belum mulai' } as const;

export default function Dashboard({ stats, daily_goal, habits, goals, schedule, recent, weekly_chart, insights }: Props) {
    const { auth, app } = usePage<Shared>().props;
    const tz = auth.user?.timezone ?? 'UTC';
    const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz });
    const xp = app!.xp;
    const doneHabits = habits.filter((h) => h.completed).length;

    return (
        <>
            <PageHeader title={`${greeting(tz)}, ${auth.user?.name.split(' ')[0]}`} description={today}
                actions={<><Button asChild><Link href="/focus"><Timer className="size-4" aria-hidden />Mulai fokus</Link></Button><Button asChild variant="outline"><Link href="/learning"><PlusCircle className="size-4" aria-hidden />Catat aktivitas</Link></Button></>} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Trophy} label="Level & XP" value={`Level ${xp.level}`} hint={`${xp.xp} XP total`} />
                <StatCard icon={Clock} label="Total waktu belajar" value={fmtMinutes(stats.total_minutes)} hint={`Hari ini ${fmtMinutes(stats.today_minutes)}`} />
                <StatCard icon={Flame} label="Study streak" value={`${stats.streak.current} hari`} hint={stats.streak.studied_today ? `Terpanjang ${stats.streak.longest} hari` : stats.streak.current > 0 ? 'Belajar hari ini untuk menjaga streak' : `Terpanjang ${stats.streak.longest} hari`} />
                <Card className="sm:p-4">
                    <p className="text-sm text-muted">XP menuju level {xp.level + 1}</p>
                    <p className="font-heading text-2xl font-semibold tabular-nums">{xp.into_level}<span className="text-base font-normal text-muted"> / {xp.needed}</span></p>
                    <Progress className="mt-2" value={xp.progress * 100} label="Progres XP" />
                </Card>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardTitle>Aktivitas 7 hari terakhir</CardTitle>
                    <p className="mb-4 text-sm text-muted">Minggu ini: {fmtMinutes(stats.week_minutes)} belajar</p>
                    {weekly_chart.every((d) => d.minutes === 0)
                        ? <EmptyState icon={BookOpen} title="Belum ada aktivitas" description="Catat aktivitas atau selesaikan sesi fokus untuk melihat grafik mingguan." />
                        : <BarChart data={weekly_chart.map((d) => ({ label: DAY_LABELS[(parseDate(d.date).getDay() + 6) % 7], value: d.minutes }))} />}
                </Card>

                <Card>
                    <CardTitle>Target harian</CardTitle>
                    {daily_goal.indicators.length === 0 ? (
                        <p className="mt-3 text-sm text-muted">Belum ada indikator aktif. <Link href="/settings" className="text-accent underline">Atur target harian</Link>.</p>
                    ) : (
                        <div className="mt-3 space-y-3">
                            <p className="font-heading text-3xl font-semibold tabular-nums">{Math.round((daily_goal.ratio ?? 0) * 100)}%{daily_goal.achieved && <Sparkles className="ml-2 inline size-5 text-accent" aria-label="Tercapai" />}</p>
                            {daily_goal.indicators.map((i) => (
                                <div key={i.key}>
                                    <div className="mb-1 flex justify-between text-sm"><span>{i.label}</span><span className="tabular-nums text-muted">{i.current}/{i.target} {i.unit}</span></div>
                                    <Progress value={i.ratio * 100} label={i.label} />
                                </div>
                            ))}
                        </div>
                    )}
                </Card>

                <Card>
                    <div className="mb-3 flex items-center justify-between"><CardTitle>Habit hari ini</CardTitle><span className="text-sm text-muted tabular-nums">{doneHabits}/{habits.length}</span></div>
                    {habits.length === 0 ? <EmptyState icon={CheckCircle2} title="Tidak ada habit hari ini" action={<Button asChild size="sm" variant="outline"><Link href="/habits">Kelola habit</Link></Button>} /> : (
                        <ul className="space-y-3">
                            {habits.map((h) => (
                                <li key={h.id} className="flex items-center gap-3">
                                    <HabitCheck habit={h} />
                                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{h.name}</p>{h.frequency === 'weekly' && <p className="text-xs text-muted">{h.week_done}/{h.weekly_target} minggu ini</p>}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <Card>
                    <div className="mb-3 flex items-center justify-between"><CardTitle>Jadwal hari ini</CardTitle><Link href="/planner" className="text-sm text-accent underline">Planner</Link></div>
                    {schedule.length === 0 ? <EmptyState icon={CalendarPlus} title="Belum ada jadwal" description="Rencanakan sesi belajar hari ini." /> : (
                        <ul className="space-y-3">{schedule.map((s) => (
                            <li key={s.id} className="flex items-start justify-between gap-2"><div><p className="text-sm font-medium">{s.title}</p><p className="text-xs tabular-nums text-muted">{s.start_time}–{s.end_time}</p></div><Badge tone={statusTone[s.status]}>{statusLabel[s.status]}</Badge></li>
                        ))}</ul>
                    )}
                </Card>

                <Card>
                    <div className="mb-3 flex items-center justify-between"><CardTitle>Progres goal</CardTitle><Link href="/goals" className="text-sm text-accent underline">Semua</Link></div>
                    {goals.length === 0 ? <EmptyState icon={Target} title="Belum ada goal aktif" /> : (
                        <ul className="space-y-4">{goals.map((g) => (
                            <li key={g.id}><div className="mb-1 flex justify-between gap-2 text-sm"><span className="truncate font-medium">{g.name}</span><span className="tabular-nums text-muted">{g.current_value}/{g.target_value} {g.unit}</span></div><Progress value={g.percent} label={g.name} /></li>
                        ))}</ul>
                    )}
                </Card>

                <Card className="lg:col-span-2">
                    <div className="mb-3 flex items-center justify-between"><CardTitle>Aktivitas terbaru</CardTitle><Link href="/learning" className="text-sm text-accent underline">Riwayat</Link></div>
                    {recent.length === 0 ? <EmptyState icon={BookOpen} title="Belum ada aktivitas belajar" description="Mulai dengan mencatat aktivitas pertamamu." action={<Button asChild size="sm"><Link href="/learning">Catat aktivitas</Link></Button>} /> : (
                        <ul className="divide-y divide-line">{recent.map((a) => (
                            <li key={a.id} className="flex items-center justify-between gap-3 py-2.5"><div className="min-w-0"><p className="truncate text-sm font-medium">{a.title}</p><p className="text-xs text-muted">{a.category} · {fmtDate(a.activity_date)}</p></div><span className="shrink-0 text-sm tabular-nums">{fmtMinutes(a.duration_minutes)}</span></li>
                        ))}</ul>
                    )}
                </Card>

                <Card>
                    <CardTitle>Insight mingguan</CardTitle>
                    {insights.length === 0 ? <p className="mt-3 text-sm text-muted">Data belum cukup untuk membuat insight. Insight muncul setelah ada riwayat belajar minimal dua minggu.</p> : (
                        <ul className="mt-3 space-y-3">{insights.map((i) => (
                            <li key={i.key} className="flex gap-2"><Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden /><div><p className="text-sm">{i.text}</p><p className="text-xs text-muted">{i.basis}</p></div></li>
                        ))}</ul>
                    )}
                </Card>
            </div>
        </>
    );
}
