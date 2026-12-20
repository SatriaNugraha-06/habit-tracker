import { router } from '@inertiajs/react';
import { Bell, CalendarClock, CheckCheck, CheckCircle2, Target, Trophy } from 'lucide-react';
import { ConfirmDelete } from '@/components/shared/confirm-delete';
import { EmptyState, PageHeader } from '@/components/shared/page';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/field';
import { cn } from '@/lib/utils';

interface N { id: number; type: 'schedule' | 'habit' | 'goal' | 'daily_goal'; title: string; body: string | null; link: string | null; remind_at: string; read: boolean }
const ICON = { schedule: CalendarClock, habit: CheckCircle2, goal: Target, daily_goal: Trophy } as const;

export default function NotificationsIndex({ notifications, snoozed }: { notifications: N[]; snoozed: number }) {
    return (
        <>
            <PageHeader title="Notifications" description="Pengingat jadwal, habit, deadline goal, dan target harian."
                actions={<Button variant="secondary" disabled={notifications.every((n) => n.read)} onClick={() => router.post('/notifications/read-all', {}, { preserveScroll: true })}><CheckCheck className="size-4" aria-hidden />Tandai semua dibaca</Button>} />
            {snoozed > 0 && <p className="mb-3 text-sm text-muted">{snoozed} pengingat sedang ditunda.</p>}
            {notifications.length === 0 ? <EmptyState icon={Bell} title="Tidak ada notifikasi" description="Pengingat akan muncul di sini sesuai pengaturan di menu Settings." /> : (
                <Card className="p-0 sm:p-0">
                    <ul className="divide-y divide-line">
                        {notifications.map((n) => {
                            const Icon = ICON[n.type];
                            return (
                                <li key={n.id} className={cn('flex flex-wrap items-start gap-3 p-4', !n.read && 'bg-primary-50 dark:bg-primary-950')}>
                                    <Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium">{n.title}</p>
                                        {n.body && <p className="text-sm text-muted">{n.body}</p>}
                                        <p className="text-xs text-muted">{new Date(n.remind_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1">
                                        {!n.read && <Button size="sm" variant="secondary" onClick={() => router.patch(`/notifications/${n.id}/read`, {}, { preserveScroll: true })}>Dibaca</Button>}
                                        <Select aria-label={`Tunda ${n.title}`} className="h-9 w-32 sm:h-9" value="" onChange={(e) => e.target.value && router.post(`/notifications/${n.id}/snooze`, { minutes: Number(e.target.value) }, { preserveScroll: true })}>
                                            <option value="">Tunda…</option><option value="10">10 menit</option><option value="60">1 jam</option><option value="240">4 jam</option><option value="1440">Besok</option>
                                        </Select>
                                        <ConfirmDelete label="Hapus notifikasi" description="Hapus notifikasi ini?" onConfirm={() => router.delete(`/notifications/${n.id}`, { preserveScroll: true })} />
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </Card>
            )}
        </>
    );
}
