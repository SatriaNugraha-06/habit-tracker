import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3, Bell, BookOpen, CalendarDays, CalendarRange, CheckCircle2, GraduationCap, LayoutDashboard, LogOut,
    Menu, Moon, NotebookPen, Settings, Sun, Target, Timer, Trophy,
} from 'lucide-react';
import { motion } from 'motion/react';
import { type ReactNode, useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Progress } from '@/components/ui/progress';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import type { Shared } from '@/types';

const NAV = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/learning', label: 'Learning Tracker', icon: BookOpen },
    { href: '/habits', label: 'Habit Tracker', icon: CheckCircle2 },
    { href: '/goals', label: 'Goal Management', icon: Target },
    { href: '/planner', label: 'Study Planner', icon: CalendarRange },
    { href: '/focus', label: 'Focus Timer', icon: Timer },
    { href: '/notes', label: 'Learning Notes', icon: NotebookPen },
    { href: '/calendar', label: 'Calendar', icon: CalendarDays },
    { href: '/analytics', label: 'Progress Analytics', icon: BarChart3 },
    { href: '/notifications', label: 'Notifications', icon: Bell },
    { href: '/settings', label: 'Settings', icon: Settings },
];
const MOBILE_MAIN = ['/', '/learning', '/habits', '/focus'];

function isActive(url: string, href: string) {
    const path = url.split('?')[0];
    return href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
}

function NavLink({ item, url, unread, onNavigate }: { item: (typeof NAV)[number]; url: string; unread: number; onNavigate?: () => void }) {
    const active = isActive(url, item.href);
    return (
        <Link
            href={item.href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
            className={cn('flex h-11 items-center gap-3 rounded-base px-3 text-sm font-medium transition-colors lg:h-10',
                active ? 'bg-primary-50 text-accent dark:bg-primary-900' : 'text-muted hover:bg-subtle hover:text-fg')}
        >
            <item.icon className="size-5" aria-hidden />
            <span className="flex-1">{item.label}</span>
            {item.href === '/notifications' && unread > 0 && (
                <span className="rounded-full bg-primary-500 px-2 py-0.5 text-xs font-semibold text-on-primary" aria-label={`${unread} belum dibaca`}>{unread}</span>
            )}
        </Link>
    );
}

export default function AppLayout({ children }: { children: ReactNode }) {
    const page = usePage<Shared>();
    const { auth, app, flash } = page.props;
    const url = page.url;
    const { theme, setTheme } = useTheme();
    const [menu, setMenu] = useState(false);
    const [levelUp, setLevelUp] = useState<number | null>(null);
    const isDark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        if (flash?.level_up) setLevelUp(flash.level_up);
    }, [flash]);

    const unread = app?.unread ?? 0;
    const xp = app?.xp;
    const initials = (auth.user?.name ?? '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

    const ThemeBtn = (
        <Button variant="ghost" size="icon" onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}>
            {isDark ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
        </Button>
    );

    return (
        <div className="min-h-dvh lg:pl-64">
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded-base focus:bg-card focus:p-3">Lewati ke konten</a>

            {/* Sidebar desktop */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-card lg:flex">
                <div className="flex items-center gap-2 px-4 py-5">
                    <span className="grid size-9 place-items-center rounded-base bg-primary-500 text-on-primary"><GraduationCap className="size-5" aria-hidden /></span>
                    <span className="font-heading font-semibold leading-tight">Learning & Habit Tracker</span>
                </div>
                <nav aria-label="Navigasi utama" className="flex-1 space-y-1 overflow-y-auto px-3">
                    {NAV.map((i) => <NavLink key={i.href} item={i} url={url} unread={unread} />)}
                </nav>
                <div className="space-y-3 border-t border-line p-4">
                    {xp && (
                        <div>
                            <div className="mb-1 flex items-center justify-between text-sm"><span className="flex items-center gap-1.5 font-medium"><Trophy className="size-4 text-accent" aria-hidden />Level {xp.level}</span><span className="tabular-nums text-muted">{xp.xp} XP</span></div>
                            <Progress value={xp.progress * 100} label="Progres menuju level berikutnya" />
                            <p className="mt-1 text-xs text-muted">{xp.into_level}/{xp.needed} XP ke level {xp.level + 1}</p>
                        </div>
                    )}
                    <div className="flex items-center gap-2">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary-500 text-sm font-semibold text-white" aria-hidden>{initials}</span>
                        <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{auth.user?.name}</p><p className="truncate text-xs text-muted">{auth.user?.email}</p></div>
                        {ThemeBtn}
                    </div>
                    <Button variant="secondary" className="w-full" onClick={() => router.post('/logout')}><LogOut className="size-4" aria-hidden />Keluar</Button>
                </div>
            </aside>

            {/* Header mobile */}
            <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-card px-4 lg:hidden">
                <span className="flex items-center gap-2 font-heading font-semibold"><GraduationCap className="size-5 text-accent" aria-hidden />Habit Tracker</span>
                <div className="flex items-center gap-1">
                    {xp && <span className="mr-1 rounded-full border border-line px-2.5 py-1 text-xs font-medium">Lv {xp.level} · {xp.xp} XP</span>}
                    {ThemeBtn}
                </div>
            </header>

            <main id="main" className="mx-auto w-full max-w-[1200px] px-4 py-6 pb-28 sm:px-6 lg:py-8 lg:pb-8">{children}</main>

            {/* Navigasi bawah (mobile) */}
            <nav aria-label="Navigasi mobile" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
                {NAV.filter((n) => MOBILE_MAIN.includes(n.href)).map((n) => {
                    const active = isActive(url, n.href);
                    return (
                        <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined} className={cn('flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium', active ? 'text-accent' : 'text-muted')}>
                            <n.icon className="size-5" aria-hidden />{n.label.split(' ')[0]}
                        </Link>
                    );
                })}
                <button type="button" onClick={() => setMenu(true)} className="relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted">
                    <Menu className="size-5" aria-hidden />Menu
                    {unread > 0 && <span className="absolute right-5 top-2 size-2 rounded-full bg-primary-500" aria-label="Ada notifikasi baru" />}
                </button>
            </nav>
            <Modal open={menu} onOpenChange={setMenu} title="Menu">
                <nav aria-label="Semua menu" className="space-y-1">
                    {NAV.map((i) => <NavLink key={i.href} item={i} url={url} unread={unread} onNavigate={() => setMenu(false)} />)}
                </nav>
                <Button variant="secondary" className="mt-4 w-full" onClick={() => router.post('/logout')}><LogOut className="size-4" aria-hidden />Keluar</Button>
            </Modal>

            {/* Level up */}
            <Modal open={levelUp !== null} onOpenChange={(o) => !o && setLevelUp(null)} title="Naik level!">
                <div className="flex flex-col items-center gap-3 py-4 text-center">
                    <motion.div initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="grid size-20 place-items-center rounded-full bg-primary-500 text-on-primary">
                        <Trophy className="size-10" aria-hidden />
                    </motion.div>
                    <p className="font-heading text-2xl font-bold">Level {levelUp}</p>
                    <p className="text-sm text-muted">Konsistensimu membuahkan hasil. Lanjutkan!</p>
                    <Button onClick={() => setLevelUp(null)}>Lanjut</Button>
                </div>
            </Modal>

            <Toaster position="top-right" theme={isDark ? 'dark' : 'light'} />
        </div>
    );
}
