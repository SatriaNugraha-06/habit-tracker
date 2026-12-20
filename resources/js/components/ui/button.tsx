import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-base text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50',
    {
        variants: {
            variant: {
                primary: 'bg-primary-500 text-on-primary hover:bg-primary-600',
                secondary: 'bg-subtle text-fg hover:bg-line',
                outline: 'border border-primary-500 bg-transparent text-accent hover:bg-primary-50 dark:hover:bg-primary-950',
                ghost: 'text-fg hover:bg-subtle',
                destructive: 'bg-danger text-white hover:bg-danger/90',
            },
            size: {
                default: 'h-11 px-4 sm:h-10',
                sm: 'h-9 px-3',
                icon: 'size-11 sm:size-10',
            },
        },
        defaultVariants: { variant: 'primary', size: 'default' },
    },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
    asChild?: boolean;
    loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }, ref) => {
        const Comp = asChild ? Slot : 'button';
        return (
            <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
                {asChild ? children : (<>{loading && <Loader2 className="size-4 animate-spin" aria-hidden />}{children}</>)}
            </Comp>
        );
    },
);
Button.displayName = 'Button';
