import { router, useForm } from '@inertiajs/react';
import { ChevronDown, Pencil, Plus, Target } from 'lucide-react';
import * as React from 'react';
import { ConfirmDelete } from '@/components/shared/confirm-delete';
import { EmptyState, PageHeader } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { Progress } from '@/components/ui/progress';
import { fmtDate } from '@/lib/format';
import type { Goal } from '@/types';

const STATUS = { not_started: ['Belum mulai', 'neutral'], in_progress: ['Berjalan', 'info'], completed: ['Selesai', 'success'] } as const;
const SOURCE = { manual: 'Progres dicatat manual', activities: 'Otomatis: jumlah aktivitas selesai', minutes: 'Otomatis: total menit belajar' } as const;

function GoalForm({ goal, today, onDone }: { goal: Goal | null; today: string; onDone: () => void }) {
    const f = useForm({
        type: goal?.type ?? 'learning', name: goal?.name ?? '', description: goal?.description ?? '', category: goal?.category ?? '',
        target_value: String(goal?.target_value ?? 10), unit: goal?.unit ?? 'materi', auto_source: goal?.auto_source ?? 'manual',
        start_date: goal?.start_date ?? today, deadline: goal?.deadline ?? '',
    });
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: onDone };
        goal ? f.put(`/goals/${goal.id}`, opts) : f.post('/goals', opts);
    };
    return (
        <form onSubmit={submit} className="space-y-4">
            <Field label="Nama goal" error={f.errors.name}><Input required maxLength={150} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Jenis" error={f.errors.type}><Select value={f.data.type} onChange={(e) => f.setData('type', e.target.value as Goal['type'])}><option value="learning">Learning goal</option><option value="personal">Personal goal</option></Select></Field>
                <Field label="Kategori" error={f.errors.category}><Input value={f.data.category} onChange={(e) => f.setData('category', e.target.value)} /></Field>
                <Field label="Target terukur" error={f.errors.target_value}><Input type="number" min={1} required value={f.data.target_value} onChange={(e) => f.setData('target_value', e.target.value)} /></Field>
                <Field label="Satuan" error={f.errors.unit}><Input required value={f.data.unit} onChange={(e) => f.setData('unit', e.target.value)} /></Field>
                <Field label="Sumber progres" error={f.errors.auto_source}><Select value={f.data.auto_source} onChange={(e) => f.setData('auto_source', e.target.value as Goal['auto_source'])}>{Object.entries(SOURCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
                <span className="hidden sm:block" />
                <Field label="Tanggal mulai" error={f.errors.start_date}><Input type="date" required value={f.data.start_date} onChange={(e) => f.setData('start_date', e.target.value)} /></Field>
                <Field label="Deadline" error={f.errors.deadline}><Input type="date" value={f.data.deadline} onChange={(e) => f.setData('deadline', e.target.value)} /></Field>
            </div>
            <Field label="Deskripsi" error={f.errors.description}><Textarea value={f.data.description} onChange={(e) => f.setData('description', e.target.value)} /></Field>
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onDone}>Batal</Button><Button type="submit" loading={f.processing}>{goal ? 'Simpan perubahan' : 'Buat goal'}</Button></div>
        </form>
    );
}

function GoalCard({ goal, today, onEdit }: { goal: Goal; today: string; onEdit: () => void }) {
    const [open, setOpen] = React.useState(false);
    const [delta, setDelta] = React.useState('1');
    const [ms, setMs] = React.useState('');
    const [st, setSt] = React.useState<{ tone: 'neutral' | 'info' | 'success'; label: string }>({ tone: STATUS[goal.status][1], label: STATUS[goal.status][0] });
    React.useEffect(() => setSt({ tone: STATUS[goal.status][1], label: STATUS[goal.status][0] }), [goal.status]);
    const overdue = goal.deadline && goal.status !== 'completed' && goal.deadline < today;

    return (
        <Card className="space-y-3">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0"><h2 className="font-heading font-semibold">{goal.name}</h2><p className="text-sm text-muted">{goal.type === 'learning' ? 'Learning goal' : 'Personal goal'}{goal.category ? ` · ${goal.category}` : ''}</p></div>
                <div className="flex shrink-0 items-center gap-1">
                    <Badge tone={st.tone}>{st.label}</Badge>
                    <Button variant="ghost" size="icon" aria-label={`Edit ${goal.name}`} onClick={onEdit}><Pencil className="size-4" aria-hidden /></Button>
                    <ConfirmDelete label="Hapus goal" description={`Hapus goal "${goal.name}"? Aktivitas yang tertaut tidak ikut terhapus.`} onConfirm={() => router.delete(`/goals/${goal.id}`, { preserveScroll: true })} />
                </div>
            </div>
            <div>
                <div className="mb-1 flex justify-between text-sm"><span className="tabular-nums">{goal.current_value} dari {goal.target_value} {goal.unit}</span><span className="font-medium tabular-nums">{goal.percent}%</span></div>
                <Progress value={goal.percent} label={`Progres ${goal.name}`} />
                <p className="mt-1 text-xs text-muted">{SOURCE[goal.auto_source]} · Mulai {fmtDate(goal.start_date)}{goal.deadline && <> · Deadline <span className={overdue ? 'font-medium text-danger' : ''}>{fmtDate(goal.deadline)}{overdue && ' (lewat)'}</span></>}</p>
            </div>
            {goal.auto_source === 'manual' && (
                <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); const n = parseInt(delta, 10); if (n) router.post(`/goals/${goal.id}/progress`, { delta: n }, { preserveScroll: true }); }}>
                    <Input type="number" aria-label="Tambah progres" className="w-24" value={delta} onChange={(e) => setDelta(e.target.value)} />
                    <Button type="submit" size="sm" variant="outline">Catat progres</Button>
                    <span className="text-xs text-muted">Angka negatif = koreksi</span>
                </form>
            )}
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex items-center gap-1 text-sm text-accent"><ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />Milestone & riwayat</button>
            {open && (
                <div className="grid gap-4 border-t border-line pt-3 md:grid-cols-2">
                    <div>
                        <p className="mb-2 text-sm font-medium">Milestone ({goal.milestones?.filter((m) => m.is_done).length}/{goal.milestones?.length})</p>
                        <ul className="space-y-1">
                            {goal.milestones?.map((m) => (
                                <li key={m.id} className="flex items-center gap-2"><label className="flex flex-1 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary-500" checked={m.is_done} onChange={() => router.patch(`/milestones/${m.id}`, {}, { preserveScroll: true })} /><span className={m.is_done ? 'text-muted line-through' : ''}>{m.title}</span></label>
                                    <ConfirmDelete label="Hapus milestone" description={`Hapus milestone "${m.title}"?`} onConfirm={() => router.delete(`/milestones/${m.id}`, { preserveScroll: true })} /></li>
                            ))}
                        </ul>
                        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (ms.trim()) router.post(`/goals/${goal.id}/milestones`, { title: ms }, { preserveScroll: true, onSuccess: () => setMs('') }); }}>
                            <Input aria-label="Milestone baru" placeholder="Milestone baru" value={ms} onChange={(e) => setMs(e.target.value)} /><Button type="submit" size="sm" variant="secondary">Tambah</Button>
                        </form>
                    </div>
                    <div>
                        <p className="mb-2 text-sm font-medium">Riwayat perkembangan</p>
                        {goal.logs?.length ? (
                            <ul className="space-y-1 text-sm">{goal.logs.map((l) => <li key={l.id} className="flex justify-between gap-2"><span className="truncate">{l.note ?? (l.source_type === 'manual' ? 'Progres manual' : 'Otomatis')}</span><span className="shrink-0 tabular-nums text-muted">{l.delta > 0 ? '+' : ''}{l.delta} → {l.value_after}</span></li>)}</ul>
                        ) : <p className="text-sm text-muted">Belum ada riwayat.</p>}
                    </div>
                </div>
            )}
        </Card>
    );
}

export default function GoalsIndex({ goals, today }: { goals: Goal[]; today: string }) {
    const [editing, setEditing] = React.useState<Goal | null>(null);
    const [open, setOpen] = React.useState(false);
    return (
        <>
            <PageHeader title="Goal Management" description="Setiap goal punya target terukur; persentase dihitung dari pencapaian aktual."
                actions={<Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="size-4" aria-hidden />Goal baru</Button>} />
            {goals.length === 0 ? (
                <EmptyState icon={Target} title="Belum ada goal" description="Contoh: “Menguasai dasar JavaScript” dengan target 20 materi." action={<Button onClick={() => { setEditing(null); setOpen(true); }}>Buat goal</Button>} />
            ) : (
                <div className="grid gap-4 lg:grid-cols-2">{goals.map((g) => <GoalCard key={g.id} goal={g} today={today} onEdit={() => { setEditing(g); setOpen(true); }} />)}</div>
            )}
            <Modal open={open} onOpenChange={setOpen} title={editing ? 'Edit goal' : 'Goal baru'} className="max-w-xl">
                <GoalForm key={editing?.id ?? 'new'} goal={editing} today={today} onDone={() => setOpen(false)} />
            </Modal>
        </>
    );
}
