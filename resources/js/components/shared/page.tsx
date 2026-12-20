import { Head } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import * as React from 'react';
import { Card } from '@/components/ui/card';

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
    return (
        <>
            <Head title={title} />
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="font-heading text-3xl font-bold max-sm:text-[1.875rem]">{title}</h1>
                    {description && <p className="mt-1 max-w-[70ch] text-sm text-muted">{description}</p>}
                </div>
                {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
            </div>
        </>
    );
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description?: string; action?: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-2 rounded-base border border-dashed border-neutral-300 px-6 py-10 text-center dark:border-neutral-700">
            <Icon className="size-8 text-muted" aria-hidden />
            <p className="font-heading font-semibold">{title}</p>
            {description && <p className="max-w-[50ch] text-sm text-muted">{description}</p>}
            {action && <div className="mt-2">{action}</div>}
        </div>
    );
}

export function StatCard({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: React.ReactNode; hint?: React.ReactNode }) {
    return (
        <Card className="flex items-start gap-3 sm:p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-base bg-primary-50 text-accent dark:bg-primary-900"><Icon className="size-5" aria-hidden /></span>
            <div className="min-w-0">
                <p className="text-sm text-muted">{label}</p>
                <p className="font-heading text-2xl font-semibold tabular-nums">{value}</p>
                {hint && <p className="text-sm text-muted">{hint}</p>}
            </div>
        </Card>
    );
}

/** Daftar item dengan transisi masuk ringan (hanya saat item ditambah). */
export function FadeIn({ children, className }: { children: React.ReactNode; className?: string }) {
    return <motion.div className={className} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>{children}</motion.div>;
}

export function FormError({ message }: { message?: string }) {
    return message ? <p role="alert" className="rounded-base border border-danger px-3 py-2 text-sm text-danger">{message}</p> : null;
}
