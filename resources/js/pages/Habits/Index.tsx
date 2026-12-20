import { router, useForm } from '@inertiajs/react';
import { CheckCircle2, Flame, Pencil, Plus } from 'lucide-react';
import * as React from 'react';
import { ConfirmDelete } from '@/components/shared/confirm-delete';
import { HabitCheck } from '@/components/shared/habit-check';
import { EmptyState, PageHeader } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { Progress } from '@/components/ui/progress';
import { DAY_LABELS, fmtDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { HabitToday } from '@/types';

interface HabitItem extends HabitToday {
    description: string | null; days: number[]; reminder_time: string | null; start_date: string;
    streak: { current: number; longest: number; unit: string }; rate_30: number | null;
    history: { date: string; scheduled: boolean; done: boolean }[];
}

function schedule(h: HabitItem) {
    if (h.frequency === 'daily') return 'Setiap hari';
    if (h.frequency === 'days') return [...h.days].sort().map((d) => DAY_LABELS[d - 1]).join(', ');
    return `${h.weekly_target}× per minggu`;
}

function HabitForm({ habit, today, onDone }: { habit: HabitItem | null; today: string; onDone: () => void }) {
    const f = useForm({
        name: habit?.name ?? '', description: habit?.description ?? '', category: habit?.category ?? '',
        frequency: habit?.frequency ?? 'daily', weekly_target: String(habit?.weekly_target ?? 3), days: habit?.days ?? [1, 3, 5],
        target_value: String(habit?.target_value ?? 1), target_unit: habit?.target_unit ?? '', reminder_time: habit?.reminder_time ?? '', start_date: habit?.start_date ?? today,
    });
    const toggleDay = (d: number) => f.setData('days', f.data.days.includes(d) ? f.data.days.filter((x) => x !== d) : [...f.data.days, d]);
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: onDone };
        habit ? f.put(`/habits/${habit.id}`, opts) : f.post('/habits', opts);
    };
    return (
        <form onSubmit={submit} className="space-y-4">
            <Field label="Nama habit" error={f.errors.name}><Input required maxLength={120} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Kategori" error={f.errors.category}><Input value={f.data.category} onChange={(e) => f.setData('category', e.target.value)} /></Field>
                <Field label="Frekuensi" error={f.errors.frequency}>
                    <Select value={f.data.frequency} onChange={(e) => f.setData('frequency', e.target.value as HabitItem['frequency'])}><option value="daily">Setiap hari</option><option value="days">Hari tertentu</option><option value="weekly">N kali per minggu</option></Select>
                </Field>
            </div>
            {f.data.frequency === 'days' && (
                <fieldset><legend className="mb-1.5 text-sm font-medium">Hari</legend>
                    <div className="flex flex-wrap gap-2">{DAY_LABELS.map((l, i) => (
                        <button key={l} type="button" aria-pressed={f.data.days.includes(i + 1)} onClick={() => toggleDay(i + 1)} className={cn('h-11 min-w-12 rounded-base border px-3 text-sm font-medium sm:h-9', f.data.days.includes(i + 1) ? 'border-primary-500 bg-primary-500 text-on-primary' : 'border-neutral-300 dark:border-neutral-700')}>{l}</button>
                    ))}</div>
                    {f.errors.days && <p role="alert" className="mt-1 text-sm text-danger">{f.errors.days}</p>}
                </fieldset>
            )}
            {f.data.frequency === 'weekly' && <Field label="Target per minggu (kali)" error={f.errors.weekly_target}><Input type="number" min={1} max={7} value={f.data.weekly_target} onChange={(e) => f.setData('weekly_target', e.target.value)} /></Field>}
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Target per sesi" hint="1 = cukup dicentang. Mis. 20 untuk 20 halaman." error={f.errors.target_value}><Input type="number" min={1} value={f.data.target_value} onChange={(e) => f.setData('target_value', e.target.value)} /></Field>
                <Field label="Satuan target" error={f.errors.target_unit}><Input placeholder="halaman, menit, ..." value={f.data.target_unit} onChange={(e) => f.setData('target_unit', e.target.value)} /></Field>
                <Field label="Pengingat (opsional)" error={f.errors.reminder_time}><Input type="time" value={f.data.reminder_time} onChange={(e) => f.setData('reminder_time', e.target.value)} /></Field>
                <Field label="Mulai tanggal" error={f.errors.start_date}><Input type="date" value={f.data.start_date} onChange={(e) => f.setData('start_date', e.target.value)} /></Field>
            </div>
            <Field label="Deskripsi" error={f.errors.description}><Textarea value={f.data.description} onChange={(e) => f.setData('description', e.target.value)} /></Field>
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onDone}>Batal</Button><Button type="submit" loading={f.processing}>{habit ? 'Simpan perubahan' : 'Buat habit'}</Button></div>
        </form>
    );
}

export default function HabitsIndex({ habits, today }: { habits: HabitItem[]; today: string }) {
    const [editing, setEditing] = React.useState<HabitItem | null>(null);
    const [open, setOpen] = React.useState(false);

    return (
        <>
            <PageHeader title="Habit Tracker" description="Habit fleksibel: harian, hari tertentu, atau target mingguan. Streak mengikuti jadwal masing-masing habit."
                actions={<Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="size-4" aria-hidden />Habit baru</Button>} />

            {habits.length === 0 ? (
                <EmptyState icon={CheckCircle2} title="Belum ada habit" description="Buat habit pertamamu, misalnya membaca setiap hari atau olahraga Senin-Rabu-Jumat." action={<Button onClick={() => { setEditing(null); setOpen(true); }}>Buat habit</Button>} />
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {habits.map((h) => (
                        <Card key={h.id} className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0"><h2 className="truncate font-heading font-semibold">{h.name}</h2><p className="text-sm text-muted">{schedule(h)}{h.category ? ` · ${h.category}` : ''}</p></div>
                                <div className="flex shrink-0">
                                    <Button variant="ghost" size="icon" aria-label={`Edit ${h.name}`} onClick={() => { setEditing(h); setOpen(true); }}><Pencil className="size-4" aria-hidden /></Button>
                                    <ConfirmDelete label="Hapus habit" description={`Hapus habit "${h.name}" beserta riwayatnya dari tampilan?`} onConfirm={() => router.delete(`/habits/${h.id}`, { preserveScroll: true })} />
                                </div>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                {h.due || h.completed ? <HabitCheck habit={h} /> : <Badge>Tidak dijadwalkan hari ini</Badge>}
                                <div className="flex flex-wrap items-center justify-end gap-2">
                                    <Badge tone="warning"><Flame className="size-3" aria-hidden />{h.streak.current} {h.streak.unit}</Badge>
                                    {h.frequency === 'weekly' && <Badge tone="info">{h.week_done}/{h.weekly_target} minggu ini</Badge>}
                                </div>
                            </div>
                            {h.target_value > 1 && <Progress value={(h.value / h.target_value) * 100} label={`Progres ${h.name} hari ini`} />}
                            <div>
                                <div className="mb-1 flex justify-between text-xs text-muted"><span>14 hari terakhir</span><span>Terpanjang {h.streak.longest} {h.streak.unit}{h.rate_30 !== null && ` · Rate 30 hari ${Math.round(h.rate_30 * 100)}%`}</span></div>
                                <div className="flex gap-1" role="img" aria-label="Riwayat 14 hari terakhir">
                                    {h.history.map((d) => (
                                        <span key={d.date} title={`${fmtDate(d.date)}: ${!d.scheduled ? 'tidak dijadwalkan' : d.done ? 'selesai' : 'belum'}`}
                                            className={cn('h-6 flex-1 rounded-sm', d.done ? 'bg-primary-500' : d.scheduled ? 'bg-neutral-200 dark:bg-neutral-700' : 'border border-dashed border-neutral-300 dark:border-neutral-700')} />
                                    ))}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <Modal open={open} onOpenChange={setOpen} title={editing ? 'Edit habit' : 'Habit baru'} className="max-w-xl">
                <HabitForm key={editing?.id ?? 'new'} habit={editing} today={today} onDone={() => setOpen(false)} />
            </Modal>
        </>
    );
}
