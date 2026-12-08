import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function ForgotPassword() {
    const form = useForm({ email: '' });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/forgot-password');
    }

    return (
        <main className="min-h-dvh flex items-center justify-center bg-neutral-50 px-4 py-8 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
            <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 p-8 shadow-xl">
                <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">Lupa kata sandi?</h1>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Masukkan email untuk menerima tautan reset password.</p>
                <label className="mt-6 block text-sm font-medium text-neutral-700 dark:text-neutral-200">Email
                    <input type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-neutral-500 dark:border-neutral-700 dark:bg-neutral-950" />
                    {form.errors.email && <span className="mt-1 block text-xs font-medium text-neutral-800 dark:text-neutral-200">{form.errors.email}</span>}
                </label>
                <button disabled={form.processing} className="mt-5 w-full rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 disabled:opacity-60">Kirim tautan reset</button>
                <Link href="/login" className="mt-5 block text-center text-sm text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100">Kembali ke login</Link>
            </form>
        </main>
    );
}
