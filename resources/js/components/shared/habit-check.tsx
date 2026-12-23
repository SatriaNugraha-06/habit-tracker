import { router } from '@inertiajs/react';
import { Check } from 'lucide-react';
import * as React from 'react';
import { Input } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import type { HabitToday } from '@/types';

/** Kontrol pencatatan habit: tombol centang (target 1) atau input jumlah (target > 1). */
export function HabitCheck({ habit, date }: { habit: HabitToday; date?: string }) {
    const [val, setVal] = React.useState(String(habit.value));
    React.useEffect(() => setVal(String(habit.value)), [habit.value]);
    const send = (value: number) => router.post(`/habits/${habit.id}/log`, { value, date }, { preserveScroll: true });

    if (habit.target_value > 1) {
        return (
            <div className="flex items-center gap-2">
                <Input
                    type="number"
                    min={0}
                    className="h-9 w-20 sm:h-8"
                    aria-label={`Jumlah ${habit.name}`}
                    value={val}
                    onChange={(e) => setVal(e.target.value)}
                    onBlur={() => Number(val) !== habit.value && send(Math.max(0, Number(val) || 0))}
                    onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                />
                <span className="text-xs text-muted tabular-nums">
                    / {habit.target_value} {habit.target_unit}
                </span>
            </div>
        );
    }

    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={habit.completed}
            aria-label={`${habit.completed ? 'Batalkan' : 'Tandai selesai'}: ${habit.name}`}
            onClick={() => send(habit.completed ? 0 : habit.target_value)}
            className={cn(
                'grid size-11 shrink-0 place-items-center rounded-base border transition-colors sm:size-8',
                habit.completed
                    ? 'border-primary-500 bg-primary-500 text-on-primary'
                    : 'border-neutral-300 bg-card hover:bg-subtle dark:border-neutral-700',
            )}
        >
            {habit.completed && <Check className="size-4 stroke-[2.5]" aria-hidden />}
        </button>
    );
}
