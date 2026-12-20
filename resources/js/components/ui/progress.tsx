import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

/** Progress bar beranimasi; value 0..100. */
export function Progress({ value, className, label }: { value: number; className?: string; label?: string }) {
    const v = Math.max(0, Math.min(100, value));
    return (
        <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={cn('h-2 w-full overflow-hidden rounded-full bg-subtle', className)}>
            <motion.div className="h-full rounded-full bg-primary-500" initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
        </div>
    );
}
