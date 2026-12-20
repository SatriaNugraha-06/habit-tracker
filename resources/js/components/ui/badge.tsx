import { cn } from '@/lib/utils';

const dots = { neutral: 'bg-neutral-400', info: 'bg-primary-500', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger' } as const;

/** Teks tetap berwarna foreground (kontras aman); status dibawa oleh titik warna. */
export function Badge({ tone = 'neutral', children, className }: { tone?: keyof typeof dots; children: React.ReactNode; className?: string }) {
    return (
        <span className={cn('inline-flex items-center gap-1.5 rounded-full border border-line bg-subtle px-2.5 py-0.5 text-xs font-medium', className)}>
            <span className={cn('size-1.5 rounded-full', dots[tone])} aria-hidden />
            {children}
        </span>
    );
}
