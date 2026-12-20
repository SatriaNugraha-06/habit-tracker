import * as React from 'react';
import { cn } from '@/lib/utils';

const control =
    'w-full rounded-base border border-neutral-300 bg-card px-3 text-sm text-fg placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-50 dark:border-neutral-700 aria-[invalid=true]:border-danger';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
    <input ref={ref} className={cn(control, 'h-11 sm:h-10', className)} {...p} />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
    <textarea ref={ref} className={cn(control, 'min-h-24 py-2', className)} {...p} />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(({ className, ...p }, ref) => (
    <select ref={ref} className={cn(control, 'h-11 sm:h-10', className)} {...p} />
));
Select.displayName = 'Select';

/** Label di atas field, pesan error di bawah (sesuai design.md). */
export function Field({ label, error, hint, children, className }: {
    label: string; error?: string; hint?: string; children: React.ReactElement<{ id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }>; className?: string;
}) {
    const id = React.useId();
    const msgId = `${id}-msg`;
    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            <label htmlFor={id} className="text-sm font-medium">{label}</label>
            {React.cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? msgId : undefined })}
            {error ? <p id={msgId} role="alert" className="text-sm text-danger">{error}</p> : hint ? <p id={msgId} className="text-sm text-muted">{hint}</p> : null}
        </div>
    );
}
