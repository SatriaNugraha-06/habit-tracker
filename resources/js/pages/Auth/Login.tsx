import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/field';

export default function Login() {
    const form = useForm({ email: '', password: '', remember: false });

    return (
        <Card>
            <Head title="Masuk" />
            <h1 className="font-heading text-2xl font-semibold">Masuk</h1>
            <p className="mb-4 mt-1 text-sm text-muted">Aplikasi pribadi. Masuk dengan akun yang dibuat saat setup.</p>
            <form onSubmit={(e) => { e.preventDefault(); form.post('/login', { onFinish: () => form.reset('password') }); }} className="space-y-4">
                <Field label="Email" error={form.errors.email}>
                    <Input type="email" autoComplete="username" autoFocus required value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                </Field>
                <Field label="Password" error={form.errors.password}>
                    <Input type="password" autoComplete="current-password" required value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                </Field>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary-500" checked={form.data.remember} onChange={(e) => form.setData('remember', e.target.checked)} />Ingat saya</label>
                <Button type="submit" className="w-full" loading={form.processing}>Masuk</Button>
            </form>
        </Card>
    );
}
