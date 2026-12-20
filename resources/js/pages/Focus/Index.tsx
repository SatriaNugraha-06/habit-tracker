import { router, useForm, usePage } from '@inertiajs/react';
import { Coffee, Pause, Play, RotateCcw, Square, Timer, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import * as React from 'react';
import { PageHeader } from '@/components/shared/page';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { fmtClock, fmtDate, fmtMinutes } from '@/lib/format';
import { clockOffset, elapsedSeconds, type TimerState } from '@/lib/timer';
import type { FocusResult, Option, Shared } from '@/types';

type Active = TimerState & { id: number; title: string; break_seconds: number; activity_id: number | null };
interface Props {
    active: Active | null; defaults: { focus: number; break: number; xp_per_minute: number };
    categories: Option[]; activities: { id: number; title: string; category_id: number }[];
    history: { id: number; title: string; actual_seconds: number; xp_earned: number; session_date: string; notes: string | null }[];
}

function useNow(active: boolean) {
    const [now, setNow] = React.useState(() => Date.now());
    React.useEffect(() => {
        if (!active) return;
        const t = setInterval(() => setNow(Date.now()), 250);
        const vis = () => setNow(Date.now());
        document.addEventListener('visibilitychange', vis);
        return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis); };
    }, [active]);
    return now;
}

function Ring({ fraction, children }: { fraction: number; children: React.ReactNode }) {
    const r = 108, c = 2 * Math.PI * r;
    return (
        <div className="relative mx-auto size-64 sm:size-72">
            <svg viewBox="0 0 240 240" className="size-full -rotate-90" aria-hidden>
                <circle cx="120" cy="120" r={r} fill="none" strokeWidth="10" className="stroke-subtle" />
                <motion.circle cx="120" cy="120" r={r} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-primary-500" strokeDasharray={c} animate={{ strokeDashoffset: c * (1 - Math.min(1, fraction)) }} transition={{ duration: 0.3 }} />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
        </div>
    );
}

function StartForm({ defaults, categories, activities }: Pick<Props, 'defaults' | 'categories' | 'activities'>) {
    const f = useForm({ title: '', activity_id: '', category_id: String(categories[0]?.id ?? ''), planned_minutes: String(defaults.focus), break_minutes: String(defaults.break) });
    const pick = (id: string) => {
        const a = activities.find((x) => String(x.id) === id);
        f.setData((d) => ({ ...d, activity_id: id, title: a ? a.title : d.title, category_id: a ? String(a.category_id) : d.category_id }));
    };
    return (
        <Card>
            <CardTitle>Mulai sesi fokus</CardTitle>
            <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); f.post('/focus/start', { preserveScroll: true }); }}>
                <Field label="Tautkan ke aktivitas (opsional)"><Select value={f.data.activity_id} onChange={(e) => pick(e.target.value)}><option value="">Sesi baru</option>{activities.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</Select></Field>
                <Field label="Apa yang akan dipelajari?" error={f.errors.title}><Input required maxLength={150} value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} /></Field>
                <Field label="Kategori" error={f.errors.category_id}><Select disabled={!!f.data.activity_id} value={f.data.category_id} onChange={(e) => f.setData('category_id', e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Fokus (menit)" error={f.errors.planned_minutes}><Input type="number" min={1} max={240} value={f.data.planned_minutes} onChange={(e) => f.setData('planned_minutes', e.target.value)} /></Field>
                    <Field label="Istirahat (menit)" error={f.errors.break_minutes}><Input type="number" min={0} max={60} value={f.data.break_minutes} onChange={(e) => f.setData('break_minutes', e.target.value)} /></Field>
                </div>
                <p className="text-sm text-muted">Estimasi XP: {Number(f.data.planned_minutes || 0) * defaults.xp_per_minute} XP + bonus aktivitas selesai.</p>
                <Button type="submit" className="w-full" loading={f.processing}><Play className="size-4" aria-hidden />Mulai</Button>
            </form>
        </Card>
    );
}

function Running({ active, xpPerMinute }: { active: Active; xpPerMinute: number }) {
    const offset = React.useMemo(() => clockOffset(active.server_now_ms, Date.now()), [active.server_now_ms, active.status, active.last_resumed_ms, active.accumulated_seconds]);
    const now = useNow(active.status === 'running');
    const elapsed = elapsedSeconds(active, now, offset);
    const counted = Math.min(elapsed, active.planned_seconds);
    const remaining = Math.max(0, active.planned_seconds - elapsed);
    const [confirm, setConfirm] = React.useState(false);
    const [reset, setReset] = React.useState(false);
    const notes = useForm({ notes: '' });
    const done = remaining === 0;

    React.useEffect(() => {
        document.title = `${fmtClock(remaining)} · ${active.title}`;
        return () => { document.title = 'Learning & Habit Tracker'; };
    }, [remaining, active.title]);

    const act = (path: string) => router.post(`/focus/${active.id}/${path}`, {}, { preserveScroll: true });
    const tooShort = counted < 60;

    return (
        <Card className="text-center">
            <p className="text-sm text-muted">{active.status === 'paused' ? 'Dijeda' : done ? 'Waktu fokus habis' : 'Sedang fokus'}</p>
            <h2 className="mb-4 font-heading text-xl font-semibold">{active.title}</h2>
            <Ring fraction={counted / active.planned_seconds}>
                <div><p className="font-heading text-5xl font-bold tabular-nums" role="timer" aria-live="off">{fmtClock(remaining)}</p><p className="text-sm text-muted">dari {fmtClock(active.planned_seconds)}</p></div>
            </Ring>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
                {active.status === 'running' ? <Button variant="secondary" onClick={() => act('pause')}><Pause className="size-4" aria-hidden />Jeda</Button> : <Button variant="secondary" onClick={() => act('resume')}><Play className="size-4" aria-hidden />Lanjut</Button>}
                <Button variant="outline" onClick={() => setReset(true)}><RotateCcw className="size-4" aria-hidden />Reset</Button>
                <Button onClick={() => setConfirm(true)}><Square className="size-4" aria-hidden />Selesai</Button>
            </div>
            <Modal open={confirm} onOpenChange={setConfirm} title="Selesaikan sesi?">
                <form className="space-y-4 text-left" onSubmit={(e) => { e.preventDefault(); notes.post(`/focus/${active.id}/complete`, { preserveScroll: true, onSuccess: () => setConfirm(false) }); }}>
                    <p className="text-sm">Durasi tercatat <strong>{fmtMinutes(Math.floor(counted / 60))}</strong> · estimasi <strong>{Math.floor(counted / 60) * xpPerMinute} XP</strong>. Durasi final dihitung ulang oleh server.</p>
                    {tooShort && <p role="alert" className="text-sm text-danger">Sesi belum mencapai 1 menit dan belum bisa diselesaikan.</p>}
                    <Field label="Catatan sesi (opsional)" error={notes.errors.notes}><Textarea value={notes.data.notes} onChange={(e) => notes.setData('notes', e.target.value)} /></Field>
                    {(notes.errors as Record<string, string>).session && <p role="alert" className="text-sm text-danger">{(notes.errors as Record<string, string>).session}</p>}
                    <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setConfirm(false)}>Lanjut belajar</Button><Button type="submit" loading={notes.processing} disabled={tooShort}>Simpan sesi</Button></div>
                </form>
            </Modal>
            <Modal open={reset} onOpenChange={setReset} title="Reset sesi?">
                <p className="text-sm text-muted">Sesi dibatalkan dan tidak ada XP maupun aktivitas yang disimpan.</p>
                <div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={() => setReset(false)}>Kembali</Button><Button variant="destructive" onClick={() => { setReset(false); act('cancel'); }}>Batalkan sesi</Button></div>
            </Modal>
        </Card>
    );
}

function Result({ result, onClose }: { result: FocusResult; onClose: () => void }) {
    const [breakEnd, setBreakEnd] = React.useState<number | null>(null);
    const now = useNow(breakEnd !== null);
    const left = breakEnd ? Math.max(0, Math.ceil((breakEnd - now) / 1000)) : 0;
    return (
        <Card className="text-center">
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="mx-auto mb-3 grid size-14 place-items-center rounded-full bg-primary-500 text-on-primary"><Zap className="size-7" aria-hidden /></motion.div>
            <h2 className="font-heading text-xl font-semibold">Sesi selesai</h2>
            <p className="text-sm text-muted">{result.title} · {fmtMinutes(Math.round(result.actual_seconds / 60))}</p>
            <p className="my-3 font-heading text-3xl font-bold tabular-nums">+{result.xp_earned} XP</p>
            {breakEnd ? <p className="mb-3 text-sm" role="timer">{left > 0 ? `Istirahat: ${fmtClock(left)}` : 'Istirahat selesai. Siap lanjut?'}</p>
                : result.break_seconds > 0 && <Button variant="outline" className="mb-3" onClick={() => setBreakEnd(Date.now() + result.break_seconds * 1000)}><Coffee className="size-4" aria-hidden />Mulai istirahat {Math.round(result.break_seconds / 60)} menit</Button>}
            <div><Button variant="secondary" onClick={onClose}>Tutup</Button></div>
        </Card>
    );
}

export default function FocusIndex({ active, defaults, categories, activities, history }: Props) {
    const flash = usePage<Shared>().props.flash;
    const [result, setResult] = React.useState<FocusResult | null>(null);
    React.useEffect(() => { if (flash.focus_result) setResult(flash.focus_result); }, [flash]);

    return (
        <>
            <PageHeader title="Focus Timer" description="Timer dihitung dari waktu aktual di server, jadi tetap akurat walau tab tidak aktif." />
            <div className="grid gap-4 lg:grid-cols-2">
                {active ? <Running key={active.id} active={active} xpPerMinute={defaults.xp_per_minute} /> : result ? <Result result={result} onClose={() => setResult(null)} /> : <StartForm defaults={defaults} categories={categories} activities={activities} />}
                <Card>
                    <CardTitle>Sesi terakhir</CardTitle>
                    {history.length === 0 ? <p className="mt-3 flex items-center gap-2 text-sm text-muted"><Timer className="size-4" aria-hidden />Belum ada sesi fokus yang selesai.</p> : (
                        <ul className="mt-3 divide-y divide-line">{history.map((h) => (
                            <li key={h.id} className="py-2.5"><div className="flex justify-between gap-2"><span className="font-medium">{h.title}</span><span className="shrink-0 text-sm tabular-nums">+{h.xp_earned} XP</span></div><p className="text-xs text-muted">{fmtDate(h.session_date)} · {fmtMinutes(Math.round(h.actual_seconds / 60))}</p></li>
                        ))}</ul>
                    )}
                </Card>
            </div>
        </>
    );
}
