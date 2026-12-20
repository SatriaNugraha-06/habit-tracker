import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import * as React from 'react';
import { cn } from '@/lib/utils';

/** Dialog berbasis Radix (fokus & keyboard aman) dengan transisi Motion. */
export function Modal({ open, onOpenChange, title, children, className }: {
    open: boolean; onOpenChange: (o: boolean) => void; title: string; children: React.ReactNode; className?: string;
}) {
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <AnimatePresence>
                {open && (
                    <Dialog.Portal forceMount>
                        <Dialog.Overlay asChild forceMount>
                            <motion.div
                                className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-neutral-950/50 p-4"
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
                            >
                                <Dialog.Content asChild forceMount aria-describedby={undefined}>
                                    <motion.div
                                        className={cn('relative my-auto w-full max-w-lg rounded-base border border-line bg-card p-5 shadow-lg sm:p-6', className)}
                                        initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={{ duration: 0.15 }}
                                    >
                                        <div className="mb-4 flex items-start justify-between gap-4">
                                            <Dialog.Title className="font-heading text-lg font-semibold">{title}</Dialog.Title>
                                            <Dialog.Close className="-m-2 rounded-base p-2 text-muted hover:bg-subtle" aria-label="Tutup">
                                                <X className="size-5" aria-hidden />
                                            </Dialog.Close>
                                        </div>
                                        {children}
                                    </motion.div>
                                </Dialog.Content>
                            </motion.div>
                        </Dialog.Overlay>
                    </Dialog.Portal>
                )}
            </AnimatePresence>
        </Dialog.Root>
    );
}
