import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface ProfileProps { [key: string]: unknown; auth: { user: { name: string; email: string } }; }

export default function Profile() {
    const { auth } = usePage<ProfileProps>().props;
    const profile = useForm({ name: auth.user.name, email: auth.user.email });
    const password = useForm({ current_password: '', password: '', password_confirmation: '' });

    function updateProfile(event: FormEvent<HTMLFormElement>) { event.preventDefault(); profile.put('/profile'); }
    function updatePassword(event: FormEvent<HTMLFormElement>) { event.preventDefault(); password.put('/profile/password', { onSuccess: () => password.reset() }); }

    return (
        <>
            <Head title="Profil" />
            <main className="min-h-dvh bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 px-4 py-8"><div className="mx-auto max-w-2xl"><Link href="/" className="text-sm text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100">← Kembali ke dashboard</Link><h1 className="mt-6 text-3xl font-bold">Pengaturan profil</h1><div className="mt-6 grid gap-6 md:grid-cols-2"><form onSubmit={updateProfile} className="rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 p-6"><h2 className="font-semibold">Profil</h2><label className="mt-5 block text-sm font-medium">Nama<input value={profile.data.name} onChange={(event) => profile.setData('name', event.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2 focus-visible:outline-2 focus-visible:outline-neutral-500 dark:border-neutral-700 dark:bg-neutral-950" />{profile.errors.name && <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">{profile.errors.name}</span>}</label><label className="mt-4 block text-sm font-medium">Email<input type="email" value={profile.data.email} onChange={(event) => profile.setData('email', event.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2 focus-visible:outline-2 focus-visible:outline-neutral-500 dark:border-neutral-700 dark:bg-neutral-950" />{profile.errors.email && <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">{profile.errors.email}</span>}</label><button className="mt-5 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200">Simpan profil</button></form><form onSubmit={updatePassword} className="rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 p-6"><h2 className="font-semibold">Ganti password</h2>{(['current_password', 'password', 'password_confirmation'] as const).map((field) => <label key={field} className="mt-4 block text-sm font-medium">{field === 'current_password' ? 'Password saat ini' : field === 'password' ? 'Password baru' : 'Konfirmasi password'}<input type="password" value={password.data[field]} onChange={(event) => password.setData(field, event.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2 focus-visible:outline-2 focus-visible:outline-neutral-500 dark:border-neutral-700 dark:bg-neutral-950" />{password.errors[field] && <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">{password.errors[field]}</span>}</label>)}<button className="mt-5 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200">Ganti password</button></form></div></div></main>
        </>
    );
}
