import { GraduationCap } from 'lucide-react';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <main className="grid min-h-dvh place-items-center bg-app p-4">
            <div className="w-full max-w-sm">
                <div className="mb-6 flex items-center gap-2">
                    <span className="grid size-10 place-items-center rounded-base bg-primary-500 text-on-primary"><GraduationCap className="size-6" aria-hidden /></span>
                    <span className="font-heading text-lg font-semibold">Learning & Habit Tracker</span>
                </div>
                {children}
            </div>
        </main>
    );
}
