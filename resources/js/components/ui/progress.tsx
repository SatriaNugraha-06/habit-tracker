import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

/** Progress bar beranimasi; value 0..100. */
export function Progress({ value, className, indicatorClassName, label, animated = true }: { value: number; className?: string; indicatorClassName?: string; label?: string; animated?: boolean }) {
    const v = Math.max(0, Math.min(100, value));
    return (
        <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={cn('h-2 w-full overflow-hidden rounded-full bg-subtle', className)}>
            <motion.div className={cn('h-full rounded-full bg-primary-500', indicatorClassName)} initial={animated ? { width: 0 } : false} animate={{ width: `${v}%` }} transition={animated ? { duration: 0.5, ease: 'easeOut' } : { duration: 0 }} />
        </div>
    );
}
