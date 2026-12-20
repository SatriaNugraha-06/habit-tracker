import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as React from 'react';
import { PageHeader } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/field';
import { DAY_LABELS, addDays, fmtDate, fmtMinutes, parseDate } from '@/lib/format';
import { cn } from '@/lib/utils';

interface Day {
    minutes: number; activities: { id: number; title: string; minutes: number; status: string; category: string | null }[];
    schedules: { id: number; title: string; time: string; status: string }[]; habits: { name: string; value: number; done: boolean }[];
    goals: { name: string; kind: 'deadline' | 'progress'; delta?: number; status?: string }[];
}
interface Props { view: 'month' | 'week' | 'day'; date: string; from: string; to: string; days: Record<string, Day>; today: string }
type Filter = 'all' | 'learning' | 'habit' | 'schedule' | 'goal';
const FILTERS: [Filter, string][] = [['all', 'Semua'], ['learning', 'Belajar'], ['habit', 'Habit'], ['schedule', 'Jadwal'], ['goal', 'Goal']];
const EMPTY: Day = { minutes: 0, activities: [], schedules: [], habits: [], goals: [] };

function Detail({ d, f }: { d: Day; f: Filter }) {
    const show = (k: Filter) => f === 'all' || f === k;
    const rows: React.ReactNode[] = [];
    if (show('learning')) d.activities.forEach((a) => rows.push(<li key={`a${a.id}`} className="flex justify-between gap-2"><span>{a.title}</span><span className="shrink-0 text-muted">{fmtMinutes(a.minutes)}</span></li>));
    if (show('schedule')) d.schedules.forEach((s) => rows.push(<li key={`s${s.id}`} className="flex justify-between gap-2"><span>{s.title}</span><span className="shrink-0 text-muted tabular-nums">{s.time}</span></li>));
    if (show('habit')) d.habits.forEach((h, i) => rows.push(<li key={`h${i}`} className="flex justify-between gap-2"><span>{h.name}</span><Badge tone={h.done ? 'success' : 'warning'}>{h.done ? 'Selesai' : `Sebagian (${h.value})`}</Badge></li>));
    if (show('goal')) d.goals.forEach((g, i) => rows.push(<li key={`g${i}`} className="flex justify-between gap-2"><span>{g.name}</span><span className="shrink-0 text-muted">{g.kind === 'deadline' ? 'Deadline' : `${(g.delta ?? 0) > 0 ? '+' : ''}${g.delta}`}</span></li>));
    return rows.length ? <ul className="space-y-1.5 text-sm">{rows}</ul> : <p className="text-sm text-muted">Tidak ada catatan.</p>;
}

export default function CalendarIndex({ view, date, from, to, days, today }: Props) {
    const [filter, setFilter] = React.useState<Filter>('all');
    const [selected, setSelected] = React.useState(date);
    React.useEffect(() => setSelected(date), [date]);
    const step = (dir: number) => {
        if (view === 'month') { const d = parseDate(date); d.setMonth(d.getMonth() + dir, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; }
        return addDays(date, dir * (view === 'week' ? 7 : 1));
    };
    const href = (v: string, d: string) => `/calendar?view=${v}&date=${d}`;
    const dates: string[] = [];
    for (let d = from; d <= to; d = addDays(d, 1)) dates.push(d);
    const month = parseDate(date).getMonth();
    const heading = view === 'month' ? fmtDate(date, { month: 'long', year: 'numeric' }) : view === 'week' ? `${fmtDate(from)} – ${fmtDate(to)}` : fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    return (
        <>
            <PageHeader title="Calendar" description="Aktivitas belajar, habit, jadwal, dan deadline goal dalam satu kalender." />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1">
                    <Button asChild variant="secondary" size="icon" aria-label="Sebelumnya"><Link href={href(view, step(-1))}><ChevronLeft className="size-4" aria-hidden /></Link></Button>
                    <Button asChild variant="secondary"><Link href={href(view, today)}>Hari ini</Link></Button>
                    <Button asChild variant="secondary" size="icon" aria-label="Berikutnya"><Link href={href(view, step(1))}><ChevronRight className="size-4" aria-hidden /></Link></Button>
                    <span className="ml-2 font-heading font-semibold">{heading}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Input type="date" aria-label="Lompat ke tanggal" className="w-44" value={date} onChange={(e) => e.target.value && (window.location.href = href(view, e.target.value))} />
                    <div className="flex gap-1" role="group" aria-label="Tampilan">{(['month', 'week', 'day'] as const).map((v) => <Button key={v} asChild variant={view === v ? 'primary' : 'secondary'}><Link href={href(v, date)}>{v === 'month' ? 'Bulan' : v === 'week' ? 'Minggu' : 'Hari'}</Link></Button>)}</div>
                </div>
            </div>
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter jenis">
                {FILTERS.map(([k, l]) => <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={cn('h-9 rounded-full border px-3 text-sm', filter === k ? 'border-primary-500 bg-primary-500 text-on-primary' : 'border-neutral-300 dark:border-neutral-700')}>{l}</button>)}
            </div>

            {view === 'day' ? <Card><Detail d={days[date] ?? EMPTY} f={filter} /></Card> : (
                <>
                    <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted" aria-hidden>{DAY_LABELS.map((l) => <div key={l} className="py-1">{l}</div>)}</div>
                    <div className="grid grid-cols-7 gap-1">
                        {dates.map((d) => {
                            const x = days[d] ?? EMPTY;
                            const dim = view === 'month' && parseDate(d).getMonth() !== month;
                            const dots = [x.activities.length && 'bg-primary-500', x.habits.length && 'bg-success', x.schedules.length && 'bg-warning', x.goals.length && 'bg-secondary-500'].filter(Boolean) as string[];
                            return (
                                <button key={d} type="button" onClick={() => setSelected(d)} aria-label={`${fmtDate(d)}: ${fmtMinutes(x.minutes)} belajar`} aria-pressed={selected === d}
                                    className={cn('flex min-h-16 flex-col items-start rounded-base border p-1.5 text-left sm:min-h-24 sm:p-2', selected === d ? 'border-primary-500' : 'border-line', d === today && 'bg-primary-50 dark:bg-primary-900', dim && 'opacity-50')}>
                                    <span className={cn('text-sm tabular-nums', d === today && 'font-bold text-accent')}>{parseDate(d).getDate()}</span>
                                    {x.minutes > 0 && <span className="text-[11px] leading-tight text-muted sm:text-xs">{fmtMinutes(x.minutes)}</span>}
                                    <span className="mt-auto flex gap-1 pt-1">{dots.map((c, i) => <span key={i} className={cn('size-1.5 rounded-full', c)} />)}</span>
                                </button>
                            );
                        })}
                    </div>
                    <Card className="mt-4">
                        <h2 className="mb-2 font-heading font-semibold">{fmtDate(selected, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
                        <Detail d={days[selected] ?? EMPTY} f={filter} />
                    </Card>
                    <p className="mt-2 text-xs text-muted">Titik: biru = belajar, hijau = habit, oranye = jadwal, hijau tua = goal.</p>
                </>
            )}
        </>
    );
}
