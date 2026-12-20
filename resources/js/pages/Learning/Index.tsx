import { router, useForm } from '@inertiajs/react';
import { BookOpen, Pencil, Plus, Search } from 'lucide-react';
import * as React from 'react';
import { ConfirmDelete } from '@/components/shared/confirm-delete';
import { EmptyState, PageHeader } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { fmtDate, fmtMinutes } from '@/lib/format';
import type { Activity, Option, Paginated } from '@/types';

interface Props {
    activities: Paginated<Activity>; filters: Record<string, string>; categories: Option[]; goals: Option[]; today: string;
}

const STATUS = { planned: ['Direncanakan', 'neutral'], in_progress: ['Berjalan', 'info'], completed: ['Selesai', 'success'] } as const;

function ActivityForm({ activity, categories, goals, today, onDone }: { activity: Activity | null; categories: Option[]; goals: Option[]; today: string; onDone: () => void }) {
    const f = useForm({
        title: activity?.title ?? '', description: activity?.description ?? '', topic: activity?.topic ?? '',
        category_id: String(activity?.category_id ?? categories[0]?.id ?? ''), goal_id: String(activity?.goal_id ?? ''),
        duration_minutes: String(activity?.duration_minutes ?? 30), activity_date: activity?.activity_date ?? today, status: activity?.status ?? 'completed',
    });
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: onDone };
        activity ? f.put(`/learning/${activity.id}`, opts) : f.post('/learning', opts);
    };
    return (
        <form onSubmit={submit} className="space-y-4">
            <Field label="Judul aktivitas" error={f.errors.title}><Input required maxLength={150} value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Kategori" error={f.errors.category_id}><Select value={f.data.category_id} onChange={(e) => f.setData('category_id', e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
                <Field label="Materi / topik" error={f.errors.topic}><Input value={f.data.topic} onChange={(e) => f.setData('topic', e.target.value)} /></Field>
                <Field label="Durasi (menit)" error={f.errors.duration_minutes}><Input type="number" min={0} max={1440} required value={f.data.duration_minutes} onChange={(e) => f.setData('duration_minutes', e.target.value)} /></Field>
                <Field label="Tanggal" error={f.errors.activity_date}><Input type="date" required value={f.data.activity_date} onChange={(e) => f.setData('activity_date', e.target.value)} /></Field>
                <Field label="Status" error={f.errors.status}><Select value={f.data.status} onChange={(e) => f.setData('status', e.target.value as Activity['status'])}><option value="planned">Direncanakan</option><option value="in_progress">Berjalan</option><option value="completed">Selesai</option></Select></Field>
                <Field label="Tautkan ke goal" error={f.errors.goal_id}><Select value={f.data.goal_id} onChange={(e) => f.setData('goal_id', e.target.value)}><option value="">Tidak ada</option>{goals.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</Select></Field>
            </div>
            <Field label="Deskripsi" error={f.errors.description}><Textarea value={f.data.description} onChange={(e) => f.setData('description', e.target.value)} /></Field>
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onDone}>Batal</Button><Button type="submit" loading={f.processing}>{activity ? 'Simpan perubahan' : 'Tambah aktivitas'}</Button></div>
        </form>
    );
}

export default function LearningIndex({ activities, filters, categories, goals, today }: Props) {
    const [editing, setEditing] = React.useState<Activity | null>(null);
    const [open, setOpen] = React.useState(false);
    const [q, setQ] = React.useState(filters.q ?? '');
    const apply = (next: Record<string, string>) => router.get('/learning', Object.fromEntries(Object.entries({ ...filters, ...next }).filter(([, v]) => v)), { preserveState: true, preserveScroll: true });

    return (
        <>
            <PageHeader title="Learning Tracker" description="Catat dan telusuri riwayat aktivitas belajarmu."
                actions={<Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="size-4" aria-hidden />Tambah aktivitas</Button>} />

            <Card className="mb-4 sm:p-4">
                <form role="search" onSubmit={(e) => { e.preventDefault(); apply({ q }); }} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                    <div className="relative lg:col-span-2"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden /><Input aria-label="Cari judul atau topik" placeholder="Cari judul atau topik" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
                    <Select aria-label="Filter kategori" value={filters.category_id ?? ''} onChange={(e) => apply({ category_id: e.target.value })}><option value="">Semua kategori</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
                    <Select aria-label="Filter status" value={filters.status ?? ''} onChange={(e) => apply({ status: e.target.value })}><option value="">Semua status</option><option value="planned">Direncanakan</option><option value="in_progress">Berjalan</option><option value="completed">Selesai</option></Select>
                    <Input type="date" aria-label="Dari tanggal" value={filters.from ?? ''} onChange={(e) => apply({ from: e.target.value })} />
                    <Input type="date" aria-label="Sampai tanggal" value={filters.to ?? ''} onChange={(e) => apply({ to: e.target.value })} />
                </form>
            </Card>

            {activities.data.length === 0 ? (
                <EmptyState icon={BookOpen} title={Object.values(filters).some(Boolean) ? 'Tidak ada aktivitas yang cocok' : 'Belum ada aktivitas belajar'} description="Catat aktivitas pertamamu untuk mulai mengumpulkan XP dan streak."
                    action={<Button onClick={() => { setEditing(null); setOpen(true); }}>Tambah aktivitas</Button>} />
            ) : (
                <Card className="p-0 sm:p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-sm">
                            <thead className="sticky top-0 bg-subtle text-left">
                                <tr><th className="px-3 py-2.5 font-medium">Tanggal</th><th className="px-3 py-2.5 font-medium">Aktivitas</th><th className="px-3 py-2.5 font-medium">Kategori</th><th className="px-3 py-2.5 text-right font-medium">Durasi</th><th className="px-3 py-2.5 font-medium">Status</th><th className="px-3 py-2.5"><span className="sr-only">Aksi</span></th></tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {activities.data.map((a) => (
                                    <tr key={a.id}>
                                        <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">{fmtDate(a.activity_date)}</td>
                                        <td className="px-3 py-2.5"><p className="font-medium">{a.title}</p>{(a.topic || a.goal) && <p className="text-xs text-muted">{[a.topic, a.goal && `Goal: ${a.goal}`].filter(Boolean).join(' · ')}</p>}</td>
                                        <td className="px-3 py-2.5">{a.category}</td>
                                        <td className="px-3 py-2.5 text-right tabular-nums">{fmtMinutes(a.duration_minutes)}</td>
                                        <td className="px-3 py-2.5"><Badge tone={STATUS[a.status][1]}>{STATUS[a.status][0]}</Badge></td>
                                        <td className="whitespace-nowrap px-3 py-1 text-right">
                                            <Button variant="ghost" size="icon" aria-label={`Edit ${a.title}`} onClick={() => { setEditing(a); setOpen(true); }}><Pencil className="size-4" aria-hidden /></Button>
                                            <ConfirmDelete label="Hapus aktivitas" description={`Hapus "${a.title}"? XP yang sudah diperoleh tetap tercatat di riwayat.`} onConfirm={() => router.delete(`/learning/${a.id}`, { preserveScroll: true })} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex items-center justify-between border-t border-line px-3 py-2.5 text-sm">
                        <span className="text-muted">{activities.total} aktivitas · halaman {activities.current_page}/{activities.last_page}</span>
                        <div className="flex gap-2">
                            <Button size="sm" variant="secondary" disabled={!activities.prev_page_url} onClick={() => activities.prev_page_url && router.get(activities.prev_page_url, {}, { preserveState: true })}>Sebelumnya</Button>
                            <Button size="sm" variant="secondary" disabled={!activities.next_page_url} onClick={() => activities.next_page_url && router.get(activities.next_page_url, {}, { preserveState: true })}>Berikutnya</Button>
                        </div>
                    </div>
                </Card>
            )}

            <Modal open={open} onOpenChange={setOpen} title={editing ? 'Edit aktivitas' : 'Tambah aktivitas'} className="max-w-2xl">
                <ActivityForm key={editing?.id ?? 'new'} activity={editing} categories={categories} goals={goals} today={today} onDone={() => setOpen(false)} />
            </Modal>
        </>
    );
}
