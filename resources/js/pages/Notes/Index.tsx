import { router, useForm } from '@inertiajs/react';
import { NotebookPen, Pencil, Plus, Search } from 'lucide-react';
import * as React from 'react';
import { ConfirmDelete } from '@/components/shared/confirm-delete';
import { EmptyState, PageHeader } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { fmtDate } from '@/lib/format';
import type { Paginated } from '@/types';

interface Note { id: number; type: 'personal' | 'session'; title: string; body: string; category: string | null; note_date: string; focus_session_id: number | null; session: string | null }
interface Props { notes: Paginated<Note>; filters: Record<string, string>; today: string; sessions: { id: number; title: string; session_date: string }[] }

function NoteForm({ note, today, sessions, onDone }: { note: Note | null; today: string; sessions: Props['sessions']; onDone: () => void }) {
    const f = useForm({ title: note?.title ?? '', body: note?.body ?? '', category: note?.category ?? '', note_date: note?.note_date ?? today, focus_session_id: String(note?.focus_session_id ?? '') });
    return (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const o = { preserveScroll: true, onSuccess: onDone }; note ? f.put(`/notes/${note.id}`, o) : f.post('/notes', o); }}>
            <Field label="Judul" error={f.errors.title}><Input required maxLength={150} value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} /></Field>
            <Field label="Isi catatan" error={f.errors.body}><Textarea required className="min-h-40" value={f.data.body} onChange={(e) => f.setData('body', e.target.value)} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Kategori" error={f.errors.category}><Input value={f.data.category} onChange={(e) => f.setData('category', e.target.value)} /></Field>
                <Field label="Tanggal" error={f.errors.note_date}><Input type="date" required value={f.data.note_date} onChange={(e) => f.setData('note_date', e.target.value)} /></Field>
            </div>
            <Field label="Tautkan ke sesi belajar" error={f.errors.focus_session_id}><Select value={f.data.focus_session_id} onChange={(e) => f.setData('focus_session_id', e.target.value)}><option value="">Tidak ada</option>{sessions.map((s) => <option key={s.id} value={s.id}>{s.title} ({fmtDate(s.session_date)})</option>)}</Select></Field>
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onDone}>Batal</Button><Button type="submit" loading={f.processing}>Simpan</Button></div>
        </form>
    );
}

export default function NotesIndex({ notes, filters, today, sessions }: Props) {
    const [editing, setEditing] = React.useState<Note | null>(null);
    const [open, setOpen] = React.useState(false);
    const [q, setQ] = React.useState(filters.q ?? '');
    const apply = (next: Record<string, string>) => router.get('/notes', Object.fromEntries(Object.entries({ ...filters, ...next }).filter(([, v]) => v)), { preserveState: true });
    return (
        <>
            <PageHeader title="Learning Notes" description="Catatan pribadi dan catatan dari sesi fokus."
                actions={<Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="size-4" aria-hidden />Catatan baru</Button>} />
            <form role="search" onSubmit={(e) => { e.preventDefault(); apply({ q }); }} className="mb-4 grid gap-3 sm:grid-cols-[1fr_12rem]">
                <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden /><Input aria-label="Cari catatan" placeholder="Cari judul atau isi" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} /></div>
                <Select aria-label="Jenis catatan" value={filters.type ?? ''} onChange={(e) => apply({ type: e.target.value })}><option value="">Semua jenis</option><option value="personal">Pribadi</option><option value="session">Dari sesi</option></Select>
            </form>
            {notes.data.length === 0 ? (
                <EmptyState icon={NotebookPen} title="Belum ada catatan" description="Tulis ringkasan atau insight dari belajarmu." action={<Button onClick={() => { setEditing(null); setOpen(true); }}>Tulis catatan</Button>} />
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {notes.data.map((n) => (
                        <Card key={n.id} className="flex flex-col gap-2">
                            <div className="flex items-start justify-between gap-2"><h2 className="font-heading font-semibold">{n.title}</h2>
                                <div className="flex shrink-0"><Button variant="ghost" size="icon" aria-label={`Edit ${n.title}`} onClick={() => { setEditing(n); setOpen(true); }}><Pencil className="size-4" aria-hidden /></Button>
                                    <ConfirmDelete label="Hapus catatan" description={`Hapus catatan "${n.title}"?`} onConfirm={() => router.delete(`/notes/${n.id}`, { preserveScroll: true })} /></div></div>
                            <p className="line-clamp-4 whitespace-pre-line text-sm">{n.body}</p>
                            <div className="mt-auto flex flex-wrap items-center gap-2 text-xs text-muted"><span>{fmtDate(n.note_date)}</span>{n.category && <Badge>{n.category}</Badge>}{n.session && <Badge tone="info">Sesi: {n.session}</Badge>}</div>
                        </Card>
                    ))}
                </div>
            )}
            {(notes.prev_page_url || notes.next_page_url) && <div className="mt-4 flex justify-end gap-2"><Button size="sm" variant="secondary" disabled={!notes.prev_page_url} onClick={() => notes.prev_page_url && router.get(notes.prev_page_url)}>Sebelumnya</Button><Button size="sm" variant="secondary" disabled={!notes.next_page_url} onClick={() => notes.next_page_url && router.get(notes.next_page_url)}>Berikutnya</Button></div>}
            <Modal open={open} onOpenChange={setOpen} title={editing ? 'Edit catatan' : 'Catatan baru'} className="max-w-xl">
                <NoteForm key={editing?.id ?? 'new'} note={editing} today={today} sessions={sessions} onDone={() => setOpen(false)} />
            </Modal>
        </>
    );
}
