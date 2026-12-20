import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';

type PageModule = { default: { layout?: (page: ReactNode) => ReactNode } };
const pages = import.meta.glob<PageModule>('./pages/**/*.tsx');

createInertiaApp({
    title: (title) => (title ? `${title} · Learning & Habit Tracker` : 'Learning & Habit Tracker'),
    resolve: async (name) => {
        const loader = pages[`./pages/${name}.tsx`];
        if (!loader) throw new Error(`Halaman tidak ditemukan: ${name}`);
        const page = await loader();
        page.default.layout ??= name.startsWith('Auth/') ? (p) => <AuthLayout>{p}</AuthLayout> : (p) => <AppLayout>{p}</AppLayout>;
        return page;
    },
    setup({ el, App, props }) {
        // reducedMotion="user": animasi mati otomatis bila OS meminta reduced motion.
        createRoot(el).render(<MotionConfig reducedMotion="user"><App {...props} /></MotionConfig>);
    },
    progress: { color: 'var(--color-primary-500)' },
});
