import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface ResetProps { [key: string]: unknown; token: string; }

export default function ResetPassword() {
    const { token } = usePage<ResetProps>().props;
    const query = new URLSearchParams(window.location.search);
    const form = useForm({ token, email: query.get('email') ?? '', password: '', password_confirmation: '' });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/reset-password');
    }

    return (
        <main className="min-h-dvh flex items-center justify-center bg-neutral-50 px-4 py-8 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
            <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 p-8 shadow-xl">
                <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">Buat kata sandi baru</h1>
                <div className="mt-6 space-y-4">
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-200">Email<input type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-neutral-500 dark:border-neutral-700 dark:bg-neutral-950" />{form.errors.email && <span className="mt-1 block text-xs font-medium text-neutral-800 dark:text-neutral-200">{form.errors.email}</span>}</label>
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-200">Kata sandi baru<input type="password" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-neutral-500 dark:border-neutral-700 dark:bg-neutral-950" />{form.errors.password && <span className="mt-1 block text-xs font-medium text-neutral-800 dark:text-neutral-200">{form.errors.password}</span>}</label>
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-200">Konfirmasi kata sandi<input type="password" value={form.data.password_confirmation} onChange={(event) => form.setData('password_confirmation', event.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-neutral-500 dark:border-neutral-700 dark:bg-neutral-950" /></label>
                    <button disabled={form.processing} className="w-full rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 disabled:opacity-60">Reset password</button>
                </div>
                <Link href="/login" className="mt-5 block text-center text-sm text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100">Kembali ke login</Link>
            </form>
        </main>
    );
}
