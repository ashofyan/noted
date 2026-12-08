import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Register() {
    const form = useForm({ name: '', email: '', password: '', password_confirmation: '' });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/register');
    }

    return (
        <main className="min-h-dvh flex items-center justify-center bg-neutral-50 px-4 py-8 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
            <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 p-8 shadow-xl">
                <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">Buat akun</h1>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Mulai simpan ide dan catatan Anda.</p>
                <div className="mt-6 space-y-4">
                    {(['name', 'email', 'password', 'password_confirmation'] as const).map((field) => (
                        <label key={field} className="block text-sm font-medium text-neutral-700 dark:text-neutral-200">{field === 'name' ? 'Nama' : field === 'email' ? 'Email' : field === 'password_confirmation' ? 'Konfirmasi kata sandi' : 'Kata sandi'}
                            <input type={field === 'name' || field === 'email' ? field : 'password'} value={form.data[field]} onChange={(event) => form.setData(field, event.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-neutral-500 dark:border-neutral-700 dark:bg-neutral-950" />
                            {form.errors[field] && <span className="mt-1 block text-xs font-medium text-neutral-800 dark:text-neutral-200">{form.errors[field]}</span>}
                        </label>
                    ))}
                    <button disabled={form.processing} className="w-full rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 disabled:opacity-60">Daftar</button>
                </div>
                <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">Sudah punya akun? <Link href="/login" className="font-semibold text-neutral-900 hover:underline dark:text-neutral-100">Masuk</Link></p>
            </form>
        </main>
    );
}
