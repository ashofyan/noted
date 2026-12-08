import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { Archive, ChevronRight, FileText, LogOut, Menu, Plus, Search, Settings, X } from 'lucide-react';
import { InertiaNoteEditor } from '../features/notes/components/InertiaNoteEditor';
import { NoteLibrary } from '../features/notes/components/NoteLibrary';
import type { Note } from '../features/notes/types/note.types';
import { ThemeToggle } from '../shared/ThemeToggle';

interface PageProps extends InertiaPageProps {
    notes: Note[];
    auth: { user: { name: string; email: string } };
}

const sidebarItem = 'flex min-h-10 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm hover:bg-neutral-200/60 focus-visible:outline-2 focus-visible:outline-neutral-500 dark:hover:bg-neutral-800';

export default function Dashboard() {
    const { notes, auth } = usePage<PageProps>().props;
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [dirty, setDirty] = useState(false);
    const [editorBusy, setEditorBusy] = useState(false);
    const [sidebarSearch, setSidebarSearch] = useState('');
    const [createError, setCreateError] = useState(false);
    const menu = useRef<HTMLDialogElement>(null);
    const content = useRef<HTMLElement>(null);
    const viewHeading = useRef<HTMLHeadingElement>(null);
    const createForm = useForm({ title: 'Untitled Note', content: { blocks: [] } });
    const selectedNote = notes.find((note) => note.id === selectedId);
    const selectedTitle = selectedNote?.title?.trim() || 'Tanpa judul';
    const { name, email } = auth.user;
    const initial = name.trim().charAt(0).toUpperCase();
    const sidebarQuery = sidebarSearch.trim().toLocaleLowerCase('id-ID');
    const sidebarNotes = notes.filter((note) => (note.title || 'Tanpa judul').toLocaleLowerCase('id-ID').includes(sidebarQuery));

    useEffect(() => {
        if (!dirty) return;

        function warnBeforeUnload(event: BeforeUnloadEvent) {
            event.preventDefault();
            event.returnValue = true;
        }

        window.addEventListener('beforeunload', warnBeforeUnload);
        return () => window.removeEventListener('beforeunload', warnBeforeUnload);
    }, [dirty]);

    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 64rem)');
        function closeMobileMenu(event: MediaQueryListEvent) {
            if (event.matches) menu.current?.close();
        }

        desktop.addEventListener('change', closeMobileMenu);
        return () => desktop.removeEventListener('change', closeMobileMenu);
    }, []);

    function canLeaveNote() {
        return !editorBusy && (!dirty || window.confirm('Tinggalkan catatan tanpa menyimpan perubahan?'));
    }

    function showView(id: number | null) {
        menu.current?.close();
        setDirty(false);
        setSelectedId(id);
        window.requestAnimationFrame(() => {
            content.current?.scrollTo({ top: 0 });
            viewHeading.current?.focus({ preventScroll: true });
        });
    }

    function openView(id: number | null) {
        if (!createForm.processing && (id === selectedId || canLeaveNote())) {
            if (id === selectedId) {
                menu.current?.close();
                return;
            }
            showView(id);
        }
    }

    function createNote() {
        if (createForm.processing || !canLeaveNote()) return;

        setCreateError(false);
        const existingIds = new Set(notes.map((note) => note.id));
        createForm.post('/notes', {
            preserveScroll: true,
            onSuccess: (page) => {
                const created = (page.props.notes as Note[]).find((note) => !existingIds.has(note.id));
                if (created) showView(created.id);
            },
            onError: () => setCreateError(true),
            onHttpException: () => {
                setCreateError(true);
                return false;
            },
            onNetworkError: () => {
                setCreateError(true);
                return false;
            },
        });
    }

    function guardAccountNavigation(event: MouseEvent) {
        if (createForm.processing || !canLeaveNote()) event.preventDefault();
    }

    const sidebar = (mobile = false) => (
        <>
            <div className="flex min-h-14 items-center gap-2.5 border-b border-neutral-200 px-3 dark:border-neutral-800">
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-neutral-900 text-xs font-semibold text-white dark:bg-neutral-100 dark:text-neutral-900">{initial || 'N'}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{name} · Noted</span>
                {mobile && (
                    <button type="button" aria-label="Tutup navigasi" onClick={() => menu.current?.close()} className="grid size-10 shrink-0 place-items-center rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-800">
                        <X size={18} />
                    </button>
                )}
            </div>
            <nav aria-label="Ruang kerja" className="grid gap-1 px-2 pt-3">
                <button type="button" aria-current={selectedNote ? undefined : 'page'} onClick={() => openView(null)} className={`${sidebarItem} ${selectedNote ? '' : 'bg-neutral-200/70 font-semibold dark:bg-neutral-800'}`}>
                    <Archive size={16} className="shrink-0 text-neutral-500 dark:text-neutral-400" />
                    <span>Library Catatan</span>
                    <span className="ml-auto text-xs tabular-nums text-neutral-500 dark:text-neutral-400">{notes.length}</span>
                </button>
                <button type="button" onClick={createNote} disabled={createForm.processing || editorBusy} className={`${sidebarItem} disabled:opacity-50`}>
                    <Plus size={16} className="shrink-0 text-neutral-500 dark:text-neutral-400" /> {createForm.processing ? 'Membuat catatan…' : 'Catatan Baru'}
                </button>
                {createError && <p role="alert" className="px-2.5 text-xs font-medium text-neutral-800 dark:text-neutral-200">Gagal membuat catatan. Coba lagi.</p>}
            </nav>

            <nav aria-label="Catatan pribadi" className="mt-5 flex min-h-0 flex-1 flex-col gap-2 px-2">
                <div className="px-2.5 text-xs font-semibold tracking-wide text-neutral-600 uppercase dark:text-neutral-400">Catatan pribadi</div>
                {notes.length > 0 && (
                    <label className="flex min-h-10 items-center gap-2 rounded-md border border-transparent bg-neutral-200/50 px-2.5 focus-within:border-neutral-400 dark:bg-neutral-800">
                        <Search size={15} className="shrink-0 text-neutral-500 dark:text-neutral-400" />
                        <input type="search" aria-label="Cari judul di sidebar" placeholder="Cari judul…" value={sidebarSearch} onChange={(event) => setSidebarSearch(event.target.value)} className="min-w-0 flex-1 text-base outline-none lg:text-sm" />
                    </label>
                )}
                <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain pb-3">
                    {sidebarNotes.map((note) => (
                        <li key={note.id}>
                            <button type="button" aria-current={note.id === selectedId ? 'page' : undefined} onClick={() => openView(note.id)} className={`${sidebarItem} ${note.id === selectedId ? 'bg-neutral-200/70 font-semibold dark:bg-neutral-800' : 'text-neutral-700 dark:text-neutral-300'}`}>
                                <FileText size={15} className="shrink-0 text-neutral-500 dark:text-neutral-400" />
                                <span className="min-w-0 truncate">{note.title?.trim() || 'Tanpa judul'}</span>
                            </button>
                        </li>
                    ))}
                    {sidebarNotes.length === 0 && (
                        <li className="px-2.5 py-2 text-sm text-neutral-600 dark:text-neutral-400">{sidebarQuery ? 'Judul tidak ditemukan.' : 'Belum ada catatan.'}</li>
                    )}
                </ul>
            </nav>

            <div className="flex items-center gap-1 border-t border-neutral-200 p-2 dark:border-neutral-800">
                <Link href="/profile" onClick={guardAccountNavigation} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md px-2 hover:bg-neutral-200/60 dark:hover:bg-neutral-800">
                    <Settings size={16} className="shrink-0 text-neutral-500 dark:text-neutral-400" />
                    <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">Pengaturan profil</span>
                        <span className="block truncate text-xs text-neutral-600 dark:text-neutral-400">{email}</span>
                    </span>
                </Link>
                <ThemeToggle />
                <Link href="/logout" method="post" as="button" onClick={guardAccountNavigation} aria-label="Keluar" title="Keluar" className="grid size-11 shrink-0 place-items-center rounded-md text-neutral-600 hover:bg-neutral-200/60 dark:text-neutral-400 dark:hover:bg-neutral-800">
                    <LogOut size={17} />
                </Link>
            </div>
        </>
    );

    const navigation = (
        <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
            <button type="button" aria-label="Buka navigasi" aria-haspopup="dialog" onClick={() => menu.current?.showModal()} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-neutral-100 lg:hidden dark:hover:bg-neutral-800">
                <Menu size={19} />
            </button>
            {selectedNote ? (
                <>
                    <button type="button" onClick={() => openView(null)} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-1.5 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800">
                        <Archive size={16} /> <span className="hidden sm:inline">Library</span><span className="sr-only sm:hidden">Kembali ke library</span>
                    </button>
                    <ChevronRight size={14} className="shrink-0 text-neutral-400" aria-hidden="true" />
                    <span className="truncate font-medium">{selectedTitle}</span>
                </>
            ) : (
                <div className="flex min-w-0 items-center gap-2 font-medium">
                    <Archive size={16} className="hidden shrink-0 text-neutral-500 lg:block" />
                    <span className="truncate">Library Catatan</span>
                </div>
            )}
        </div>
    );

    return (
        <>
            <Head title={selectedNote ? selectedTitle : 'Library Catatan'} />
            <div className="flex h-dvh overflow-hidden bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
                <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-200 bg-neutral-100 lg:flex dark:border-neutral-800 dark:bg-neutral-900">
                    {sidebar()}
                </aside>
                <dialog
                    ref={menu}
                    aria-label="Navigasi ruang kerja"
                    onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
                    className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(19rem,calc(100%_-_2.5rem))] max-w-none bg-neutral-100 text-neutral-900 shadow-xl backdrop:bg-black/35 dark:bg-neutral-900 dark:text-neutral-100"
                >
                    <div className="flex h-full flex-col">{sidebar(true)}</div>
                </dialog>
                <main ref={content} scroll-region="" className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
                    {selectedNote ? (
                        <InertiaNoteEditor
                            key={selectedNote.id}
                            note={selectedNote}
                            navigation={navigation}
                            headingRef={viewHeading}
                            creating={createForm.processing}
                            onDirtyChange={setDirty}
                            onBusyChange={setEditorBusy}
                            onDelete={() => showView(null)}
                        />
                    ) : null}
                    <div hidden={!!selectedNote}>
                        <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
                            <div className="flex min-h-14 items-center gap-2 px-2 sm:px-6">{navigation}</div>
                        </header>
                        <NoteLibrary
                            notes={notes}
                            headingRef={selectedNote ? null : viewHeading}
                            creating={createForm.processing}
                            createError={createError}
                            onCreate={createNote}
                            onOpen={openView}
                        />
                    </div>
                </main>
            </div>
        </>
    );
}
