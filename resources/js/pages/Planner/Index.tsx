import { Link, router, useForm } from '@inertiajs/react';
import { CalendarRange, Check, ChevronLeft, ChevronRight, Pencil, Plus } from 'lucide-react';
import * as React from 'react';
import { ConfirmDelete } from '@/components/shared/confirm-delete';
import { EmptyState, PageHeader } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Select } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { addDays, fmtDate } from '@/lib/format';
import type { Option, Schedule } from '@/types';

interface Props { view: 'day' | 'week'; date: string; from: string; to: string; schedules: Schedule[]; goals: Option[]; today: string }
const TONE = { upcoming: 'info', completed: 'success', missed: 'danger' } as const;
const LABEL = { upcoming: 'Akan datang', completed: 'Selesai', missed: 'Terlewat' } as const;

function ScheduleForm({ item, date, goals, onDone }: { item: Schedule | null; date: string; goals: Option[]; onDone: () => void }) {
    const f = useForm({
        title: item?.title ?? '', topic: item?.topic ?? '', goal_id: String(item?.goal_id ?? ''),
        schedule_date: item?.schedule_date ?? date, start_time: item?.start_time ?? '19:00', end_time: item?.end_time ?? '20:00',
    });
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: onDone };
        item ? f.put(`/planner/${item.id}`, opts) : f.post('/planner', opts);
    };
    return (
        <form onSubmit={submit} className="space-y-4">
            <Field label="Judul sesi" error={f.errors.title}><Input required maxLength={150} value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} /></Field>
            <Field label="Topik" error={f.errors.topic}><Input value={f.data.topic} onChange={(e) => f.setData('topic', e.target.value)} /></Field>
            <Field label="Tanggal" error={f.errors.schedule_date}><Input type="date" required value={f.data.schedule_date} onChange={(e) => f.setData('schedule_date', e.target.value)} /></Field>
            <div className="grid grid-cols-2 gap-4">
                <Field label="Mulai" error={f.errors.start_time}><Input type="time" required value={f.data.start_time} onChange={(e) => f.setData('start_time', e.target.value)} /></Field>
                <Field label="Selesai" error={f.errors.end_time}><Input type="time" required value={f.data.end_time} onChange={(e) => f.setData('end_time', e.target.value)} /></Field>
            </div>
            <Field label="Goal terkait" error={f.errors.goal_id}><Select value={f.data.goal_id} onChange={(e) => f.setData('goal_id', e.target.value)}><option value="">Tidak ada</option>{goals.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</Select></Field>
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onDone}>Batal</Button><Button type="submit" loading={f.processing}>{item ? 'Simpan perubahan' : 'Tambah jadwal'}</Button></div>
        </form>
    );
}

export default function PlannerIndex({ view, date, from, to, schedules, goals, today }: Props) {
    const [editing, setEditing] = React.useState<Schedule | null>(null);
    const [open, setOpen] = React.useState(false);
    const step = view === 'week' ? 7 : 1;
    const href = (v: string, d: string) => `/planner?view=${v}&date=${d}`;
    const groups = schedules.reduce<Record<string, Schedule[]>>((acc, s) => ((acc[s.schedule_date] ??= []).push(s), acc), {});
    const heading = view === 'day' ? fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : `${fmtDate(from)} – ${fmtDate(to)}`;

    return (
        <>
            <PageHeader title="Study Planner" description="Jadwalkan sesi belajar. Jadwal yang lewat tanpa diselesaikan otomatis ditandai terlewat."
                actions={<Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="size-4" aria-hidden />Tambah jadwal</Button>} />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                    <Button asChild variant="secondary" size="icon" aria-label="Sebelumnya"><Link href={href(view, addDays(date, -step))}><ChevronLeft className="size-4" aria-hidden /></Link></Button>
                    <Button asChild variant="secondary"><Link href={href(view, today)}>Hari ini</Link></Button>
                    <Button asChild variant="secondary" size="icon" aria-label="Berikutnya"><Link href={href(view, addDays(date, step))}><ChevronRight className="size-4" aria-hidden /></Link></Button>
                    <span className="ml-2 font-heading font-semibold">{heading}</span>
                </div>
                <div className="flex gap-1" role="group" aria-label="Tampilan">
                    {(['day', 'week'] as const).map((v) => <Button key={v} asChild variant={view === v ? 'primary' : 'secondary'}><Link href={href(v, date)} aria-current={view === v}>{v === 'day' ? 'Harian' : 'Mingguan'}</Link></Button>)}
                </div>
            </div>
            {schedules.length === 0 ? (
                <EmptyState icon={CalendarRange} title="Belum ada jadwal" description="Tambahkan sesi belajar agar waktumu terarah." action={<Button onClick={() => { setEditing(null); setOpen(true); }}>Tambah jadwal</Button>} />
            ) : (
                <div className="space-y-4">
                    {Object.entries(groups).map(([d, items]) => (
                        <Card key={d} className="sm:p-4">
                            {view === 'week' && <h2 className="mb-2 font-heading font-semibold">{fmtDate(d, { weekday: 'long', day: 'numeric', month: 'short' })}{d === today && ' (hari ini)'}</h2>}
                            <ul className="divide-y divide-line">
                                {items.map((s) => (
                                    <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                                        <div className="min-w-0"><p className="font-medium">{s.title}</p><p className="text-sm text-muted"><span className="tabular-nums">{s.start_time}–{s.end_time}</span>{s.topic && ` · ${s.topic}`}{s.goal && ` · Goal: ${s.goal}`}</p></div>
                                        <div className="flex items-center gap-1">
                                            <Badge tone={TONE[s.status]}>{LABEL[s.status]}</Badge>
                                            <Button variant="ghost" size="icon" aria-label={s.status === 'completed' ? `Batalkan selesai ${s.title}` : `Tandai selesai ${s.title}`} onClick={() => router.patch(`/planner/${s.id}/status`, { status: s.status === 'completed' ? 'upcoming' : 'completed' }, { preserveScroll: true })}><Check className="size-4" aria-hidden /></Button>
                                            <Button variant="ghost" size="icon" aria-label={`Edit ${s.title}`} onClick={() => { setEditing(s); setOpen(true); }}><Pencil className="size-4" aria-hidden /></Button>
                                            <ConfirmDelete label="Hapus jadwal" description={`Hapus jadwal "${s.title}"?`} onConfirm={() => router.delete(`/planner/${s.id}`, { preserveScroll: true })} />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    ))}
                </div>
            )}
            <Modal open={open} onOpenChange={setOpen} title={editing ? 'Edit jadwal' : 'Tambah jadwal'}>
                <ScheduleForm key={editing?.id ?? 'new'} item={editing} date={date} goals={goals} onDone={() => setOpen(false)} />
            </Modal>
        </>
    );
}
