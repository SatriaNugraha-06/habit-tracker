import { BarChart3, Clock, Flame, Lightbulb, Target, Trophy } from 'lucide-react';
import { BarChart, HBar, Heatmap } from '@/components/shared/charts';
import { EmptyState, PageHeader, StatCard } from '@/components/shared/page';
import { Card, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { DAY_LABELS, fmtDate, fmtMinutes, parseDate } from '@/lib/format';
import type { Insight, Level, SeriesPoint } from '@/types';

interface Props {
    analytics: {
        total_minutes: number; today_minutes: number; week_minutes: number; month_minutes: number;
        streak: { current: number; longest: number }; habit_completion_rate: number | null; goal_completion_rate: number | null; xp: Level;
        daily: SeriesPoint[]; weekly: SeriesPoint[]; monthly: SeriesPoint[]; weekday: { iso: number; minutes: number }[];
        heatmap: Record<string, number>; distribution: { name: string; minutes: number }[]; insights: Insight[];
    };
    xp_history: { id: number; amount: number; description: string; level_after: number; at: string }[];
    today: string;
}
const pct = (v: number | null) => (v === null ? 'Belum ada data' : `${Math.round(v * 100)}%`);

export default function AnalyticsIndex({ analytics: a, xp_history, today }: Props) {
    const dayName = (d: string) => DAY_LABELS[(parseDate(d).getDay() + 6) % 7];
    const empty = a.total_minutes === 0;
    return (
        <>
            <PageHeader title="Progress Analytics" description="Seluruh angka dihitung dari data aktivitas, habit, goal, dan XP yang tercatat." />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Clock} label="Total waktu belajar" value={fmtMinutes(a.total_minutes)} hint={`Bulan ini ${fmtMinutes(a.month_minutes)}`} />
                <StatCard icon={Flame} label="Study streak" value={`${a.streak.current} hari`} hint={`Terpanjang ${a.streak.longest} hari`} />
                <StatCard icon={Target} label="Habit completion (30 hari)" value={pct(a.habit_completion_rate)} />
                <StatCard icon={Trophy} label="Goal selesai" value={pct(a.goal_completion_rate)} hint={`Level ${a.xp.level} · ${a.xp.xp} XP`} />
            </div>
            {empty ? <div className="mt-4"><EmptyState icon={BarChart3} title="Belum ada data untuk dianalisis" description="Grafik akan muncul setelah kamu mencatat aktivitas atau menyelesaikan sesi fokus." /></div> : (
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <Card><CardTitle>7 hari terakhir</CardTitle><BarChart className="mt-4" data={a.daily.map((d) => ({ label: dayName(d.date), value: d.minutes }))} /></Card>
                    <Card><CardTitle>8 minggu terakhir</CardTitle><BarChart className="mt-4" data={a.weekly.map((d) => ({ label: fmtDate(d.date, { day: 'numeric', month: 'short' }), value: d.minutes }))} /></Card>
                    <Card><CardTitle>6 bulan terakhir</CardTitle><BarChart className="mt-4" data={a.monthly.map((d) => ({ label: fmtDate(d.date, { month: 'short' }), value: d.minutes }))} /></Card>
                    <Card><CardTitle>Produktivitas per hari (8 minggu)</CardTitle><BarChart className="mt-4" data={a.weekday.map((d) => ({ label: DAY_LABELS[d.iso - 1], value: d.minutes }))} /></Card>
                    <Card>
                        <CardTitle>Distribusi kategori (30 hari)</CardTitle>
                        <div className="mt-4 space-y-3">{a.distribution.length === 0 ? <p className="text-sm text-muted">Belum ada aktivitas 30 hari terakhir.</p> : a.distribution.map((d) => <HBar key={d.name} label={d.name} value={d.minutes} max={a.distribution[0].minutes} text={fmtMinutes(d.minutes)} />)}</div>
                    </Card>
                    <Card><CardTitle>Heatmap 26 minggu</CardTitle><div className="mt-4"><Heatmap data={a.heatmap} today={today} /></div></Card>
                </div>
            )}
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardTitle>Insight</CardTitle>
                    {a.insights.length === 0 ? <p className="mt-3 text-sm text-muted">Data belum cukup untuk insight yang bisa dipercaya. Insight muncul setelah ada cukup riwayat belajar dan habit.</p> : (
                        <ul className="mt-3 space-y-3">{a.insights.map((i) => <li key={i.key} className="flex gap-2"><Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden /><div><p className="text-sm">{i.text}</p><p className="text-xs text-muted">Dasar: {i.basis}</p></div></li>)}</ul>
                    )}
                </Card>
                <Card>
                    <CardTitle>Riwayat XP</CardTitle>
                    <div className="mb-3 mt-2"><div className="mb-1 flex justify-between text-sm"><span>Level {a.xp.level}</span><span className="tabular-nums text-muted">{a.xp.into_level}/{a.xp.needed} XP</span></div><Progress value={a.xp.progress * 100} label="Progres level" /></div>
                    {xp_history.length === 0 ? <p className="text-sm text-muted">Belum ada XP. Selesaikan sesi fokus atau aktivitas untuk memulai.</p> : (
                        <ul className="divide-y divide-line">{xp_history.map((t) => <li key={t.id} className="flex justify-between gap-2 py-2 text-sm"><span className="truncate">{t.description}</span><span className="shrink-0 tabular-nums">+{t.amount} XP</span></li>)}</ul>
                    )}
                </Card>
            </div>
        </>
    );
}
