import { Trash2 } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

/** Aksi hapus selalu lewat konfirmasi (design.md). */
export function ConfirmDelete({ label, description, onConfirm, trigger, confirmText = 'Hapus', triggerClassName, dialogClassName }: {
    label: string; description: string; onConfirm: () => void; trigger?: React.ReactNode; confirmText?: string; triggerClassName?: string; dialogClassName?: string;
}) {
    const [open, setOpen] = React.useState(false);
    return (
        <>
            {trigger ? <span onClick={() => setOpen(true)}>{trigger}</span> : (
                <Button type="button" variant="ghost" size="icon" className={triggerClassName} aria-label={label} onClick={() => setOpen(true)}><Trash2 className="size-4" aria-hidden /></Button>
            )}
            <Modal open={open} onOpenChange={setOpen} title={label} className={dialogClassName}>
                <p className="text-sm text-muted">{description}</p>
                <div className="mt-6 flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
                    <Button type="button" variant="destructive" onClick={() => { setOpen(false); onConfirm(); }}>{confirmText}</Button>
                </div>
            </Modal>
        </>
    );
}
