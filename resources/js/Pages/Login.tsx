import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, Eye, EyeOff, FileText, Library, LoaderCircle, LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ThemeToggle } from '../shared/ThemeToggle';

const inputContainer = 'flex min-h-12 items-center gap-3 rounded-lg border border-neutral-300 bg-white px-3 focus-within:border-neutral-600 focus-within:ring-2 focus-within:ring-neutral-600/20 has-aria-invalid:border-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:focus-within:border-neutral-400 dark:focus-within:ring-neutral-400/20 dark:has-aria-invalid:border-neutral-400';
const inputStyle = 'min-h-12 min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-neutral-500 dark:placeholder:text-neutral-500';
const linkStyle = 'rounded-sm font-semibold text-neutral-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-600 dark:text-neutral-200 dark:focus-visible:outline-neutral-200';

export default function Login() {
    const form = useForm({ email: '', password: '', remember: false });
    const [showPassword, setShowPassword] = useState(false);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!form.processing) form.post('/login');
    }

    return (
        <>
            <Head title="Masuk — Noted" />
            <main lang="id" className="min-h-dvh bg-neutral-50 text-neutral-900 lg:grid lg:grid-cols-2 dark:bg-neutral-950 dark:text-neutral-100">
                <div className="relative flex min-h-dvh min-w-0 flex-col px-5 sm:px-10 lg:px-12">
                    <div className="flex shrink-0 items-center gap-2.5 py-6 sm:py-8">
                        <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-neutral-900 text-base font-bold text-white dark:bg-neutral-100 dark:text-neutral-900">N</span>
                        <span className="text-lg font-semibold tracking-tight">Noted</span>
                        <div className="ml-auto"><ThemeToggle /></div>
                    </div>

                    <div className="grid flex-1 grid-cols-1 content-center justify-items-center py-8 sm:py-12 lg:pb-24">
                        <section aria-labelledby="login-heading" className="w-full min-w-0 max-w-sm">
                            <h1 id="login-heading" className="text-3xl font-bold tracking-tight sm:text-[2.5rem]">Masuk ke Noted</h1>

                            <form onSubmit={submit} aria-busy={form.processing} className="mt-8 grid grid-cols-1 gap-5">
                                <div className="grid grid-cols-1 gap-2">
                                    <label htmlFor="login-email" className="text-sm font-medium">Email</label>
                                    <div className={inputContainer}>
                                        <Mail aria-hidden="true" size={18} className="shrink-0 text-neutral-500 dark:text-neutral-400" />
                                        <input
                                            id="login-email"
                                            name="email"
                                            type="email"
                                            autoComplete="username"
                                            autoCapitalize="none"
                                            required
                                            value={form.data.email}
                                            onChange={(event) => form.setData('email', event.target.value)}
                                            aria-invalid={!!form.errors.email}
                                            aria-describedby={form.errors.email ? 'login-email-error' : undefined}
                                            placeholder="Input email"
                                            className={inputStyle}
                                        />
                                    </div>
                                    {form.errors.email && <p id="login-email-error" role="alert" className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{form.errors.email}</p>}
                                </div>

                                <div className="grid grid-cols-1 gap-2">
                                    <label htmlFor="login-password" className="text-sm font-medium">Kata sandi</label>
                                    <div className={inputContainer}>
                                        <LockKeyhole aria-hidden="true" size={18} className="shrink-0 text-neutral-500 dark:text-neutral-400" />
                                        <input
                                            id="login-password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            autoComplete="current-password"
                                            spellCheck={false}
                                            required
                                            value={form.data.password}
                                            onChange={(event) => form.setData('password', event.target.value)}
                                            aria-invalid={!!form.errors.password}
                                            aria-describedby={form.errors.password ? 'login-password-error' : undefined}
                                            placeholder="Input password"
                                            className={inputStyle}
                                        />
                                        <button
                                            type="button"
                                            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-neutral-600 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:focus-visible:outline-neutral-200"
                                        >
                                            {showPassword ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
                                        </button>
                                    </div>
                                    {form.errors.password && <p id="login-password-error" role="alert" className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{form.errors.password}</p>}
                                    <Link href="/forgot-password" className={`${linkStyle} justify-self-end py-1.5 text-sm`}>Lupa kata sandi?</Link>
                                </div>

                                <button type="submit" disabled={form.processing} className="relative flex min-h-12 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-10 text-sm font-semibold text-white transition-colors hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-300 dark:focus-visible:outline-neutral-200">
                                    {form.processing && <LoaderCircle aria-hidden="true" size={17} className="motion-safe:animate-spin" />}
                                    {form.processing ? 'Sedang masuk…' : 'Masuk'}
                                    {!form.processing && <ArrowRight aria-hidden="true" size={17} className="absolute right-4" />}
                                </button>
                            </form>

                            <p className="mt-7 border-t border-neutral-200 pt-5 text-center text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                                Belum punya akun? <Link href="/register" className={linkStyle}>Buat akun</Link>
                            </p>
                        </section>
                    </div>
                </div>

                <div aria-hidden="true" className="relative m-3 hidden min-w-0 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 p-10 lg:flex xl:p-16 dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,#fafafa,transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top_left,#404040,transparent_65%)]" />
                    <div className="relative w-full max-w-lg">
                        <p className="max-w-[12ch] text-5xl leading-[1.08] font-semibold tracking-tight text-neutral-950 xl:text-6xl dark:text-neutral-100">Ruang untuk ide Anda.</p>
                        <div className="mt-8 overflow-hidden rounded-xl border border-neutral-300 bg-white shadow-xl shadow-black/10 dark:border-neutral-700 dark:bg-neutral-950">
                            <div className="flex h-11 items-center gap-2 border-b border-neutral-200 px-4 text-xs font-medium text-neutral-700 dark:border-neutral-800 dark:text-neutral-300">
                                <Library size={15} /> Library Catatan
                            </div>
                            <div className="grid min-h-52 grid-cols-[1fr_2fr]">
                                <div className="space-y-2 border-r border-neutral-200 bg-neutral-100 p-2 text-xs text-neutral-700 xl:p-3 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                                    <div className="flex items-center gap-1.5 rounded bg-neutral-200 p-1.5 font-medium dark:bg-neutral-800"><FileText size={13} className="shrink-0" /> Rencana minggu ini</div>
                                    <div className="flex items-center gap-1.5 p-1.5"><FileText size={13} className="shrink-0" /> Ide tulisan</div>
                                </div>
                                <div className="p-5 xl:p-6">
                                    <FileText size={24} strokeWidth={1.4} className="text-neutral-600 dark:text-neutral-400" />
                                    <p className="mt-3 text-lg font-bold tracking-tight text-neutral-900 xl:text-xl dark:text-neutral-100">Rencana minggu ini</p>
                                    <div className="mt-4 flex flex-col gap-2.5">
                                        <div className="h-2 w-full rounded-full bg-neutral-200 dark:bg-neutral-800" />
                                        <div className="h-2 w-4/5 rounded-full bg-neutral-200 dark:bg-neutral-800" />
                                        <div className="h-2 w-3/5 rounded-full bg-neutral-200 dark:bg-neutral-800" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
