import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3, Bell, BookOpen, CalendarDays, CalendarRange, CheckCircle2, LayoutDashboard, LogOut,
    type LucideIcon, Menu, Moon, NotebookPen, Settings, Sun, Target, Timer, Trophy,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { type ReactNode, useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import type { Shared } from '@/types';

interface NavItem {
    href: string;
    label: string;
    icon: LucideIcon;
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
    {
        label: 'Overview',
        items: [
            { href: '/', label: 'Dashboard', icon: LayoutDashboard },
        ],
    },
    {
        label: 'Daily Practice',
        items: [
            { href: '/learning', label: 'Learning Tracker', icon: BookOpen },
            { href: '/habits', label: 'Habit Tracker', icon: CheckCircle2 },
            { href: '/focus', label: 'Focus Timer', icon: Timer },
        ],
    },
    {
        label: 'Planning',
        items: [
            { href: '/goals', label: 'Goal Management', icon: Target },
            { href: '/planner', label: 'Study Planner', icon: CalendarRange },
            { href: '/calendar', label: 'Calendar', icon: CalendarDays },
        ],
    },
    {
        label: 'Knowledge',
        items: [
            { href: '/notes', label: 'Learning Notes', icon: NotebookPen },
        ],
    },
    {
        label: 'Insights',
        items: [
            { href: '/analytics', label: 'Progress Analytics', icon: BarChart3 },
            { href: '/notifications', label: 'Notifications', icon: Bell },
        ],
    },
    {
        label: 'Preferences',
        items: [
            { href: '/settings', label: 'Settings', icon: Settings },
        ],
    },
];

const MOBILE_MAIN: NavItem[] = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/learning', label: 'Learning', icon: BookOpen },
    { href: '/habits', label: 'Habits', icon: CheckCircle2 },
    { href: '/focus', label: 'Focus', icon: Timer },
];

function isActive(url: string, href: string) {
    const path = url.split('?')[0];
    return href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
}

function NavLink({
    item,
    url,
    unread,
    onNavigate,
}: {
    item: NavItem;
    url: string;
    unread: number;
    onNavigate?: () => void;
}) {
    const active = isActive(url, item.href);
    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
                'group relative flex h-11 items-center gap-2.5 rounded-base px-2.5 text-sm transition-colors lg:h-9',
                active
                    ? 'bg-subtle font-medium text-fg'
                    : 'text-muted hover:bg-subtle/60 hover:text-fg',
            )}
        >
            {active && (
                <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-primary-500"
                    aria-hidden
                />
            )}
            <item.icon
                className={cn(
                    'size-4 shrink-0 transition-colors',
                    active ? 'text-accent' : 'text-muted group-hover:text-fg',
                )}
                aria-hidden
            />
            <span className="flex-1 truncate">{item.label}</span>
            {item.href === '/notifications' && unread > 0 && (
                <span
                    className="rounded-full bg-primary-500 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-on-primary tabular-nums"
                    aria-label={`${unread} belum dibaca`}
                >
                    {unread}
                </span>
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
    const isDark =
        theme === 'dark' ||
        (theme === 'system' &&
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        if (flash?.level_up) setLevelUp(flash.level_up);
    }, [flash]);

    const unread = app?.unread ?? 0;
    const initials = (auth.user?.name ?? '?')
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const ThemeBtn = (
        <Button
            variant="ghost"
            size="icon"
            className="size-9 text-muted hover:text-fg max-lg:size-11"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
        >
            {isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
        </Button>
    );

    return (
        <MotionConfig reducedMotion="user">
            <div className="min-h-dvh lg:pl-60">
                <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded-base focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:shadow-md"
                >
                    Lewati ke konten
                </a>

                {/* Sidebar desktop */}
                <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-card lg:flex">
                    <div className="flex h-14 items-center gap-2.5 border-b border-line px-4">
                        <span className="grid size-6 shrink-0 place-items-center rounded-base bg-neutral-900 text-xs font-bold text-white dark:bg-neutral-100 dark:text-neutral-900" aria-hidden>
                            LH
                        </span>
                        <span className="truncate font-heading text-sm font-semibold tracking-tight text-fg">
                            Learning & Habit
                        </span>
                    </div>

                    <nav aria-label="Navigasi utama" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                        {NAV_GROUPS.map((group) => (
                            <div key={group.label}>
                                <p className="mb-1 px-2.5 text-[11px] font-medium uppercase tracking-wider text-muted/80">
                                    {group.label}
                                </p>
                                <div className="space-y-0.5">
                                    {group.items.map((item) => (
                                        <NavLink key={item.href} item={item} url={url} unread={unread} />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </nav>

                    <div className="border-t border-line p-3">
                        <div className="flex items-center gap-2.5 rounded-base px-1.5 py-1.5">
                            <span
                                className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary-500 text-xs font-semibold text-white"
                                aria-hidden
                            >
                                {initials}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium leading-tight text-fg">{auth.user?.name}</p>
                                <p className="truncate text-xs text-muted">{auth.user?.email}</p>
                            </div>
                            {ThemeBtn}
                        </div>
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            className="mt-1 flex h-9 w-full items-center gap-2.5 rounded-base px-2.5 text-sm text-muted transition-colors hover:bg-subtle/60 hover:text-fg"
                        >
                            <LogOut className="size-4 shrink-0" aria-hidden />
                            <span>Keluar</span>
                        </button>
                    </div>
                </aside>

                {/* Header mobile */}
                <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-card px-4 lg:hidden">
                    <div className="flex items-center gap-2">
                        <span className="grid size-6 shrink-0 place-items-center rounded-base bg-neutral-900 text-xs font-bold text-white dark:bg-neutral-100 dark:text-neutral-900" aria-hidden>
                            LH
                        </span>
                        <span className="font-heading text-sm font-semibold text-fg">Learning & Habit</span>
                    </div>
                    <div className="flex items-center gap-1">
                        {ThemeBtn}
                    </div>
                </header>

                <main id="main" className="mx-auto w-full max-w-[1120px] px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
                    {children}
                </main>

                {/* Navigasi bawah (mobile) */}
                <nav
                    aria-label="Navigasi mobile"
                    className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
                >
                    {MOBILE_MAIN.map((n) => {
                        const active = isActive(url, n.href);
                        return (
                            <Link
                                key={n.href}
                                href={n.href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                                    active ? 'text-accent' : 'text-muted',
                                )}
                            >
                                <n.icon className="size-5" aria-hidden />
                                <span>{n.label}</span>
                            </Link>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => setMenu(true)}
                        aria-label="Menu lainnya"
                        className="relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted"
                    >
                        <Menu className="size-5" aria-hidden />
                        <span>More</span>
                        {unread > 0 && (
                            <span
                                className="absolute right-5 top-2.5 size-2 rounded-full bg-primary-500"
                                aria-label="Ada notifikasi baru"
                            />
                        )}
                    </button>
                </nav>

                <Modal open={menu} onOpenChange={setMenu} title="Navigasi">
                    <nav aria-label="Semua menu" className="space-y-4">
                        {NAV_GROUPS.map((group) => (
                            <div key={group.label}>
                                <p className="mb-1 px-2.5 text-[11px] font-medium uppercase tracking-wider text-muted/80">
                                    {group.label}
                                </p>
                                <div className="space-y-0.5">
                                    {group.items.map((item) => (
                                        <NavLink
                                            key={item.href}
                                            item={item}
                                            url={url}
                                            unread={unread}
                                            onNavigate={() => setMenu(false)}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </nav>
                    <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary-500 text-xs font-semibold text-white" aria-hidden>
                                {initials}
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{auth.user?.name}</p>
                                <p className="truncate text-xs text-muted">{auth.user?.email}</p>
                            </div>
                        </div>
                        <Button variant="secondary" size="sm" onClick={() => router.post('/logout')}>
                            <LogOut className="size-4" aria-hidden />
                            Keluar
                        </Button>
                    </div>
                </Modal>

                {/* Level up */}
                <Modal open={levelUp !== null} onOpenChange={(o) => !o && setLevelUp(null)} title="Naik level">
                    <div className="flex flex-col items-center gap-3 py-4 text-center">
                        <motion.div
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            className="grid size-16 place-items-center rounded-full bg-primary-500 text-on-primary"
                        >
                            <Trophy className="size-8" aria-hidden />
                        </motion.div>
                        <p className="font-heading text-xl font-bold">Level {levelUp}</p>
                        <p className="text-sm text-muted">Konsistensimu membuahkan hasil. Lanjutkan!</p>
                        <Button onClick={() => setLevelUp(null)}>Lanjut</Button>
                    </div>
                </Modal>

                <Toaster position="top-right" theme={isDark ? 'dark' : 'light'} />
            </div>
        </MotionConfig>
    );
}
