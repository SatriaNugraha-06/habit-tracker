import { Head } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import * as React from 'react';
import { Card } from '@/components/ui/card';

export function PageHeader({
    eyebrow,
    title,
    description,
    actions,
}: {
    eyebrow?: string;
    title: string;
    description?: string;
    actions?: React.ReactNode;
}) {
    return (
        <>
            <Head title={title} />
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                    {eyebrow && (
                        <p className="mb-1 text-xs font-medium text-muted">{eyebrow}</p>
                    )}
                    <h1 className="font-heading text-2xl font-semibold tracking-tight text-fg sm:text-[1.75rem]">
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1 max-w-[65ch] text-sm text-muted">{description}</p>
                    )}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
        </>
    );
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
}: {
    icon: LucideIcon;
    title: string;
    description?: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-2 rounded-base border border-dashed border-line px-6 py-8 text-center">
            <Icon className="size-6 text-muted" aria-hidden />
            <p className="font-heading text-sm font-semibold text-fg">{title}</p>
            {description && <p className="max-w-[48ch] text-sm text-muted">{description}</p>}
            {action && <div className="mt-2">{action}</div>}
        </div>
    );
}

export function StatCard({
    icon: Icon,
    label,
    value,
    hint,
}: {
    icon: LucideIcon;
    label: string;
    value: React.ReactNode;
    hint?: React.ReactNode;
}) {
    return (
        <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted">{label}</p>
                <Icon className="size-4 shrink-0 text-muted" aria-hidden />
            </div>
            <p className="mt-2 font-heading text-2xl font-semibold tracking-tight tabular-nums text-fg">
                {value}
            </p>
            {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
        </Card>
    );
}

/** Daftar item dengan transisi masuk ringan (hanya saat item ditambah). */
export function FadeIn({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
        >
            {children}
        </motion.div>
    );
}

export function FormError({ message }: { message?: string }) {
    return message ? (
        <p role="alert" className="rounded-base border border-danger px-3 py-2 text-sm text-danger">
            {message}
        </p>
    ) : null;
}
