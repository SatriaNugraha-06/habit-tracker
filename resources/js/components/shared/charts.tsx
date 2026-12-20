import { motion } from 'motion/react';
import { fmtMinutes, parseDate } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Bar chart sederhana (div + Motion); setiap batang punya label teks untuk pembaca layar. */
export function BarChart({ data, format = fmtMinutes, className }: {
    data: { label: string; value: number }[]; format?: (n: number) => string; className?: string;
}) {
    const max = Math.max(1, ...data.map((d) => d.value));
    return (
        <div className={cn('flex h-44 items-end gap-2', className)} role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(', ')}>
            {data.map((d) => (
                <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${d.label}: ${format(d.value)}`}>
                    <span className="text-xs tabular-nums text-muted">{d.value > 0 ? format(d.value) : ''}</span>
                    <motion.div className="w-full max-w-10 rounded-t-base bg-primary-500" initial={{ height: 0 }} animate={{ height: `${Math.max(d.value > 0 ? 4 : 1, (d.value / max) * 100)}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
                    <span className="w-full truncate text-center text-xs text-muted">{d.label}</span>
                </div>
            ))}
        </div>
    );
}

export function HBar({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
    return (
        <div>
            <div className="mb-1 flex justify-between gap-2 text-sm"><span className="truncate">{label}</span><span className="tabular-nums text-muted">{text}</span></div>
            <div className="h-2 rounded-full bg-subtle"><motion.div className="h-2 rounded-full bg-secondary-500" initial={{ width: 0 }} animate={{ width: `${(value / Math.max(1, max)) * 100}%` }} transition={{ duration: 0.5 }} /></div>
        </div>
    );
}

const level = (m: number) => (m <= 0 ? 'bg-subtle' : m < 30 ? 'bg-primary-200 dark:bg-primary-800' : m < 60 ? 'bg-primary-300 dark:bg-primary-700' : m < 120 ? 'bg-primary-500' : 'bg-primary-700 dark:bg-primary-400');

/** Heatmap aktivitas 26 minggu (kolom = minggu, baris = Senin..Minggu). */
export function Heatmap({ data, today }: { data: Record<string, number>; today: string }) {
    const end = parseDate(today);
    const start = new Date(end);
    start.setDate(end.getDate() - 181);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7)); // mundur ke Senin
    const weeks: { date: string; m: number; future: boolean }[][] = [];
    for (let d = new Date(start); d <= end || weeks.length === 0; ) {
        const col: { date: string; m: number; future: boolean }[] = [];
        for (let i = 0; i < 7; i++) {
            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            col.push({ date: iso, m: data[iso] ?? 0, future: d > end });
            d.setDate(d.getDate() + 1);
        }
        weeks.push(col);
        if (d > end) break;
    }
    return (
        <div className="overflow-x-auto pb-1">
            <div className="flex w-max gap-1" role="img" aria-label="Heatmap aktivitas belajar 26 minggu terakhir">
                {weeks.map((col, i) => (
                    <div key={i} className="flex flex-col gap-1">
                        {col.map((c) => (
                            <div key={c.date} title={`${c.date}: ${fmtMinutes(c.m)}`} className={cn('size-3.5 rounded-sm', c.future ? 'opacity-0' : level(c.m))} />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
