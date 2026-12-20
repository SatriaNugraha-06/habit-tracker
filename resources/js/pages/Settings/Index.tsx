import { useForm } from '@inertiajs/react';
import { Monitor, Moon, Sun } from 'lucide-react';
import * as React from 'react';
import { PageHeader } from '@/components/shared/page';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Field, Input, Select } from '@/components/ui/field';
import { useTheme, type Theme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import type { Option } from '@/types';

interface Prefs {
    daily_minutes_target: number | null; daily_sessions_target: number | null; daily_habits_enabled: boolean;
    daily_activity_category_id: number | null; daily_activity_count: number | null; weekly_minutes_target: number | null;
    xp_per_minute: number; xp_activity_bonus: number; default_focus_minutes: number; default_break_minutes: number;
    notify_schedule: boolean; schedule_lead_minutes: number; notify_habits: boolean; habit_reminder_time: string;
    notify_goals: boolean; goal_lead_days: number; notify_daily_goal: boolean; daily_goal_reminder_time: string;
}
interface Props { profile: { name: string; email: string; timezone: string }; prefs: Prefs; categories: Option[]; timezones: string[] }

const s = (v: number | null) => (v === null ? '' : String(v));
function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
    return <label className="flex min-h-11 items-center gap-2 text-sm sm:min-h-0"><input type="checkbox" className="size-4 accent-primary-500" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
}

export default function SettingsIndex({ profile, prefs, categories, timezones }: Props) {
    const { theme, setTheme } = useTheme();
    const pf = useForm({ ...profile });
    const pw = useForm({ current_password: '', password: '', password_confirmation: '' });
    const pr = useForm({
        daily_minutes_target: s(prefs.daily_minutes_target), daily_sessions_target: s(prefs.daily_sessions_target), daily_habits_enabled: prefs.daily_habits_enabled,
        daily_activity_category_id: s(prefs.daily_activity_category_id), daily_activity_count: s(prefs.daily_activity_count), weekly_minutes_target: s(prefs.weekly_minutes_target),
        xp_per_minute: String(prefs.xp_per_minute), xp_activity_bonus: String(prefs.xp_activity_bonus), default_focus_minutes: String(prefs.default_focus_minutes), default_break_minutes: String(prefs.default_break_minutes),
        notify_schedule: prefs.notify_schedule, schedule_lead_minutes: String(prefs.schedule_lead_minutes), notify_habits: prefs.notify_habits, habit_reminder_time: prefs.habit_reminder_time,
        notify_goals: prefs.notify_goals, goal_lead_days: String(prefs.goal_lead_days), notify_daily_goal: prefs.notify_daily_goal, daily_goal_reminder_time: prefs.daily_goal_reminder_time,
    });
    const set = <K extends keyof typeof pr.data>(k: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => pr.setData(k, e.target.value as never);
    const themes: [Theme, string, typeof Sun][] = [['light', 'Terang', Sun], ['dark', 'Gelap', Moon], ['system', 'Ikuti sistem', Monitor]];

    return (
        <>
            <PageHeader title="Settings" description="Profil, tampilan, target harian, XP, timer, dan pengingat." />
            <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardTitle>Tampilan</CardTitle>
                    <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Tema">
                        {themes.map(([k, l, Icon]) => <button key={k} type="button" role="radio" aria-checked={theme === k} onClick={() => setTheme(k)} className={cn('flex h-11 items-center gap-2 rounded-base border px-4 text-sm font-medium sm:h-10', theme === k ? 'border-primary-500 bg-primary-50 text-accent dark:bg-primary-900' : 'border-neutral-300 dark:border-neutral-700')}><Icon className="size-4" aria-hidden />{l}</button>)}
                    </div>
                </Card>

                <Card>
                    <CardTitle>Profil</CardTitle>
                    <form className="mt-3 space-y-4" onSubmit={(e) => { e.preventDefault(); pf.patch('/settings/profile', { preserveScroll: true }); }}>
                        <Field label="Nama" error={pf.errors.name}><Input required value={pf.data.name} onChange={(e) => pf.setData('name', e.target.value)} /></Field>
                        <Field label="Email" error={pf.errors.email}><Input type="email" required value={pf.data.email} onChange={(e) => pf.setData('email', e.target.value)} /></Field>
                        <Field label="Zona waktu" hint="Menentukan pergantian hari untuk streak dan target harian." error={pf.errors.timezone}>
                            <Select value={pf.data.timezone} onChange={(e) => pf.setData('timezone', e.target.value)}>{timezones.map((z) => <option key={z} value={z}>{z}</option>)}</Select>
                        </Field>
                        <Button type="submit" loading={pf.processing}>Simpan profil</Button>
                    </form>
                </Card>

                <Card className="lg:col-span-2">
                    <CardTitle>Preferensi</CardTitle>
                    <form className="mt-3 space-y-6" onSubmit={(e) => { e.preventDefault(); pr.patch('/settings/preferences', { preserveScroll: true }); }}>
                        <fieldset className="space-y-3"><legend className="mb-2 font-medium">Target harian (kosongkan untuk menonaktifkan)</legend>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                <Field label="Durasi belajar (menit)" error={pr.errors.daily_minutes_target}><Input type="number" min={1} value={pr.data.daily_minutes_target} onChange={set('daily_minutes_target')} /></Field>
                                <Field label="Jumlah sesi fokus" error={pr.errors.daily_sessions_target}><Input type="number" min={1} value={pr.data.daily_sessions_target} onChange={set('daily_sessions_target')} /></Field>
                                <Field label="Target belajar mingguan (menit)" error={pr.errors.weekly_minutes_target}><Input type="number" min={1} value={pr.data.weekly_minutes_target} onChange={set('weekly_minutes_target')} /></Field>
                                <Field label="Aktivitas selesai dalam kategori" error={pr.errors.daily_activity_category_id}><Select value={pr.data.daily_activity_category_id} onChange={set('daily_activity_category_id')}><option value="">Nonaktif</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
                                <Field label="Jumlah aktivitas" error={pr.errors.daily_activity_count}><Input type="number" min={1} value={pr.data.daily_activity_count} onChange={set('daily_activity_count')} /></Field>
                            </div>
                            <Check label="Sertakan penyelesaian habit hari ini" checked={pr.data.daily_habits_enabled} onChange={(v) => pr.setData('daily_habits_enabled', v)} />
                        </fieldset>
                        <fieldset><legend className="mb-2 font-medium">XP & timer</legend>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <Field label="XP per menit fokus" error={pr.errors.xp_per_minute}><Input type="number" min={0} value={pr.data.xp_per_minute} onChange={set('xp_per_minute')} /></Field>
                                <Field label="Bonus aktivitas selesai" error={pr.errors.xp_activity_bonus}><Input type="number" min={0} value={pr.data.xp_activity_bonus} onChange={set('xp_activity_bonus')} /></Field>
                                <Field label="Fokus default (menit)" error={pr.errors.default_focus_minutes}><Input type="number" min={1} value={pr.data.default_focus_minutes} onChange={set('default_focus_minutes')} /></Field>
                                <Field label="Istirahat default (menit)" error={pr.errors.default_break_minutes}><Input type="number" min={0} value={pr.data.default_break_minutes} onChange={set('default_break_minutes')} /></Field>
                            </div>
                        </fieldset>
                        <fieldset><legend className="mb-2 font-medium">Pengingat</legend>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2"><Check label="Jadwal belajar" checked={pr.data.notify_schedule} onChange={(v) => pr.setData('notify_schedule', v)} /><Field label="Ingatkan sebelum mulai (menit)" error={pr.errors.schedule_lead_minutes}><Input type="number" min={0} value={pr.data.schedule_lead_minutes} onChange={set('schedule_lead_minutes')} /></Field></div>
                                <div className="space-y-2"><Check label="Habit" checked={pr.data.notify_habits} onChange={(v) => pr.setData('notify_habits', v)} /><Field label="Jam pengingat habit" error={pr.errors.habit_reminder_time}><Input type="time" value={pr.data.habit_reminder_time} onChange={set('habit_reminder_time')} /></Field></div>
                                <div className="space-y-2"><Check label="Deadline goal" checked={pr.data.notify_goals} onChange={(v) => pr.setData('notify_goals', v)} /><Field label="Ingatkan H-… hari" error={pr.errors.goal_lead_days}><Input type="number" min={0} value={pr.data.goal_lead_days} onChange={set('goal_lead_days')} /></Field></div>
                                <div className="space-y-2"><Check label="Target harian" checked={pr.data.notify_daily_goal} onChange={(v) => pr.setData('notify_daily_goal', v)} /><Field label="Jam pengingat target harian" error={pr.errors.daily_goal_reminder_time}><Input type="time" value={pr.data.daily_goal_reminder_time} onChange={set('daily_goal_reminder_time')} /></Field></div>
                            </div>
                        </fieldset>
                        <Button type="submit" loading={pr.processing}>Simpan preferensi</Button>
                    </form>
                </Card>

                <Card>
                    <CardTitle>Ganti password</CardTitle>
                    <form className="mt-3 space-y-4" onSubmit={(e) => { e.preventDefault(); pw.put('/settings/password', { preserveScroll: true, onSuccess: () => pw.reset() }); }}>
                        <Field label="Password saat ini" error={pw.errors.current_password}><Input type="password" autoComplete="current-password" value={pw.data.current_password} onChange={(e) => pw.setData('current_password', e.target.value)} /></Field>
                        <Field label="Password baru" hint="Minimal 8 karakter." error={pw.errors.password}><Input type="password" autoComplete="new-password" value={pw.data.password} onChange={(e) => pw.setData('password', e.target.value)} /></Field>
                        <Field label="Ulangi password baru"><Input type="password" autoComplete="new-password" value={pw.data.password_confirmation} onChange={(e) => pw.setData('password_confirmation', e.target.value)} /></Field>
                        <Button type="submit" loading={pw.processing}>Ganti password</Button>
                    </form>
                </Card>
            </div>
        </>
    );
}
