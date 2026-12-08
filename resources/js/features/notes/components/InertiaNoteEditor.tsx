import EditorJS from '@editorjs/editorjs';
import Header from '@editorjs/header';
import List from '@editorjs/list';
import Checklist from '@editorjs/checklist';
import Table from '@editorjs/table';
import CodeTool from '@editorjs/code';
import Quote from '@editorjs/quote';
import Delimiter from '@editorjs/delimiter';
import InlineCode from '@editorjs/inline-code';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode, Ref } from 'react';
import { router } from '@inertiajs/react';
import { Check, LoaderCircle, Save, Trash2 } from 'lucide-react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '../../../shared/ui/alert-dialog';
import type { Note } from '../types/note.types';

interface InertiaNoteEditorProps {
    note: Note;
    navigation: ReactNode;
    headingRef: Ref<HTMLHeadingElement>;
    creating: boolean;
    onDirtyChange: (dirty: boolean) => void;
    onBusyChange: (busy: boolean) => void;
    onDelete: () => void;
}

export function InertiaNoteEditor({ note, navigation, headingRef, creating, onDirtyChange, onBusyChange, onDelete }: InertiaNoteEditorProps) {
    const holder = useRef<HTMLDivElement>(null);
    const editor = useRef<EditorJS | null>(null);
    const revision = useRef(0);
    const [initialContent] = useState(note.content);
    const [title, setTitle] = useState(note.title ?? '');
    const [ready, setReady] = useState(false);
    const [dirty, setDirty] = useState(false);
    const [action, setAction] = useState<'save' | 'delete' | null>(null);
    const [failure, setFailure] = useState('');
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteFailure, setDeleteFailure] = useState('');

    useEffect(() => {
        const container = holder.current;
        if (!container) return;

        const element = document.createElement('div');
        container.appendChild(element);
        let active = true;
        const instance = new EditorJS({
            holder: element,
            data: initialContent ?? undefined,
            minHeight: 220,
            placeholder: 'Tulis isi catatan di sini…',
            onChange: () => {
                if (!active || editor.current !== instance) return;

                revision.current += 1;
                setDirty(true);
                onDirtyChange(true);
            },
            tools: {
                header: { class: Header, inlineToolbar: ['link', 'inlineCode'] },
                list: { class: List, inlineToolbar: true },
                checklist: { class: Checklist, inlineToolbar: true },
                table: { class: Table, inlineToolbar: true },
                code: { class: CodeTool, inlineToolbar: true },
                quote: { class: Quote, inlineToolbar: true },
                delimiter: Delimiter,
                inlineCode: { class: InlineCode, shortcut: 'CMD+SHIFT+M' },
            },
        });

        void instance.isReady.then(() => {
            if (active) {
                editor.current = instance;
                setReady(true);
            } else {
                instance.destroy();
            }
        }).catch(() => {
            if (active) setFailure('Editor gagal dimuat. Buka kembali catatan untuk mencoba lagi.');
        });

        return () => {
            active = false;
            if (editor.current === instance) {
                editor.current = null;
                instance.destroy();
            }
            element.remove();
        };
    }, [initialContent, onDirtyChange]);

    function finishAction() {
        setAction(null);
        onBusyChange(false);
    }

    async function save() {
        if (!editor.current || !dirty || action || creating) return;

        const savedRevision = revision.current;
        setFailure('');
        setAction('save');
        onBusyChange(true);

        try {
            const content = await editor.current.save();
            const message = 'Catatan gagal disimpan. Coba lagi.';
            router.put(`/notes/${note.id}`, { title, content: { ...content, blocks: content.blocks.map((block) => ({ ...block })) } }, {
                preserveScroll: true,
                onSuccess: () => {
                    if (savedRevision === revision.current) {
                        setDirty(false);
                        onDirtyChange(false);
                    }
                },
                onError: (errors) => setFailure(errors.title || errors.content || message),
                onHttpException: () => { setFailure(message); return false; },
                onNetworkError: () => { setFailure(message); return false; },
                onFinish: finishAction,
            });
        } catch {
            setFailure('Isi catatan gagal dibaca. Coba simpan lagi.');
            finishAction();
        }
    }

    function remove() {
        if (action || creating) return;

        setDeleteFailure('');
        setAction('delete');
        onBusyChange(true);
        const message = 'Catatan gagal dihapus. Coba lagi.';

        router.delete(`/notes/${note.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteOpen(false);
                onDelete();
            },
            onError: () => setDeleteFailure(message),
            onHttpException: () => { setDeleteFailure(message); return false; },
            onNetworkError: () => { setDeleteFailure(message); return false; },
            onFinish: finishAction,
        });
    }

    function updateTitle(value: string) {
        revision.current += 1;
        setTitle(value);
        setDirty(true);
        onDirtyChange(true);
    }

    const deleting = action === 'delete';
    const saveStatus = action === 'save' ? 'Menyimpan…' : deleting ? 'Menghapus…' : dirty ? 'Belum disimpan' : ready ? 'Tersimpan' : 'Memuat editor…';

    return (
        <div className="min-h-dvh bg-white dark:bg-neutral-950">
            <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
                <div className="flex min-h-14 items-center gap-1 px-2 sm:gap-3 sm:px-6">
                    {navigation}
                    <div className="flex shrink-0 items-center gap-1">
                        <button type="button" aria-label="Simpan catatan" title="Simpan catatan" onClick={() => void save()} disabled={!ready || !dirty || !!action || creating} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium hover:bg-neutral-100 disabled:opacity-45 sm:px-3 dark:hover:bg-neutral-800">
                            {action === 'save' ? <LoaderCircle size={17} className="motion-safe:animate-spin" /> : <Save size={17} />}
                            <span className="hidden sm:inline">Simpan</span>
                        </button>
                        <AlertDialog open={deleteOpen} onOpenChange={(open) => {
                            if (deleting) return;
                            setDeleteOpen(open);
                            if (open) setDeleteFailure('');
                        }}>
                            <AlertDialogTrigger asChild>
                                <button type="button" aria-label="Hapus catatan" title="Hapus catatan" disabled={!!action || creating} className="grid size-11 place-items-center rounded-md text-neutral-600 hover:bg-neutral-200 hover:text-neutral-950 disabled:opacity-45 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white">
                                    <Trash2 size={17} />
                                </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent onEscapeKeyDown={(event) => { if (deleting) event.preventDefault(); }}>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Hapus catatan?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Catatan <strong>“{note.title?.trim() || 'Tanpa judul'}”</strong> akan dihapus permanen.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                {deleteFailure && (
                                    <p role="alert" className="rounded-md border border-neutral-300 p-3 text-sm font-medium dark:border-neutral-700">{deleteFailure}</p>
                                )}
                                <AlertDialogFooter>
                                    <AlertDialogCancel aria-disabled={deleting}>Batal</AlertDialogCancel>
                                    <AlertDialogAction aria-disabled={deleting} onClick={(event) => {
                                        event.preventDefault();
                                        remove();
                                    }}>
                                        {deleting && <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />}
                                        {deleting ? 'Menghapus…' : 'Hapus catatan'}
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>
                <div className="border-t border-neutral-100 px-4 py-1.5 text-xs text-neutral-600 sm:px-6 dark:border-neutral-900 dark:text-neutral-400">
                    {failure ? (
                        <p role="alert" className="wrap-anywhere font-medium text-neutral-800 dark:text-neutral-200">{failure}</p>
                    ) : (
                        <p role="status" className="flex items-center gap-1.5">
                            {ready && !dirty && !action && <Check size={13} />}
                            {saveStatus}
                        </p>
                    )}
                </div>
            </header>
            <section aria-label="Editor catatan" className="mx-auto max-w-[54rem] px-5 pb-20 pt-8 sm:px-12 sm:pt-12">
                <h1 ref={headingRef} tabIndex={-1} className="sr-only">Editor catatan</h1>
                <input
                    aria-label="Judul catatan"
                    value={title}
                    maxLength={255}
                    onChange={(event) => updateTitle(event.target.value)}
                    placeholder="Tanpa judul"
                    className="w-full rounded-sm py-1 text-3xl font-bold tracking-tight placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-400 sm:text-5xl"
                />
                <div ref={holder} className="noted-editor mt-6 min-w-0 sm:mt-8" />
            </section>
        </div>
    );
}
