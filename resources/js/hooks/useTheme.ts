import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import type { Shared } from '@/types';

export type Theme = 'light' | 'dark' | 'system';

function apply(theme: Theme) {
    const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
}

export function useTheme() {
    const { app } = usePage<Shared>().props;
    const [theme, setThemeState] = useState<Theme>(() => {
        try {
            return (localStorage.getItem('theme') as Theme | null) ?? app?.theme ?? 'system';
        } catch {
            return app?.theme ?? 'system';
        }
    });

    useEffect(() => {
        apply(theme);
        if (theme !== 'system') return;
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const on = () => apply('system');
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, [theme]);

    const setTheme = useCallback((t: Theme) => {
        setThemeState(t);
        try {
            localStorage.setItem('theme', t);
        } catch { /* storage tidak tersedia */ }
        if (app) router.patch('/settings/theme', { theme: t }, { preserveScroll: true, preserveState: true, showProgress: false });
    }, [app]);

    const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    return { theme, setTheme, isDark };
}
