import { useMemo, useState } from 'react';
import type { Ref } from 'react';
import { CalendarDays, ChevronRight, FileText, LayoutGrid, List, Plus, Search, X } from 'lucide-react';
import type { Note } from '../types/note.types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../shared/ui/select';
import { extractNoteText, formatFriendlyDate } from '../utils/noteUtils';

interface NoteLibraryProps {
    notes: Note[];
    headingRef: Ref<HTMLHeadingElement>;
    creating: boolean;
    createError: boolean;
    onCreate: () => void;
    onOpen: (id: number) => void;
}

type SortOrder = 'updated' | 'created' | 'title';

export function NoteLibrary({ notes, headingRef, creating, createError, onCreate, onOpen }: NoteLibraryProps) {
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState<SortOrder>('updated');
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const query = search.trim().toLocaleLowerCase('id-ID');

    const entries = useMemo(() => notes.map((note) => {
        const title = note.title?.trim() || 'Tanpa judul';
        const content = extractNoteText(note.content);
        return { note, title, content, searchable: `${title} ${content}`.toLocaleLowerCase('id-ID') };
    }), [notes]);

    const results = useMemo(() => entries.filter(({ searchable }) => searchable.includes(query)).sort((first, second) => {
        if (sort === 'title') return first.title.localeCompare(second.title, 'id-ID');

        const date = sort === 'created' ? 'created_at' : 'updated_at';
        return Date.parse(second.note[date]) - Date.parse(first.note[date]);
    }), [entries, query, sort]);

    const viewButton = 'grid size-10 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 aria-pressed:bg-neutral-200 aria-pressed:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:aria-pressed:bg-neutral-700 dark:aria-pressed:text-white';

    return (
        <section aria-labelledby="library-heading" className="@container mx-auto flex max-w-[78rem] flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5 dark:border-neutral-800">
                <div className="min-w-0">
                    <h1 id="library-heading" ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight sm:text-3xl">Library Catatan</h1>
                    <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{notes.length} catatan pribadi</p>
                </div>
                <button type="button" disabled={creating} onClick={onCreate} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-neutral-900 px-3.5 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300">
                    <Plus size={16} /> {creating ? 'Membuat…' : 'Catatan Baru'}
                </button>
            </div>

            {createError && <p role="alert" className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Gagal membuat catatan. Coba lagi.</p>}

            {notes.length > 0 && (
                <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
                    <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 focus-within:border-neutral-500 @2xl:max-w-md dark:border-neutral-700 dark:bg-neutral-900">
                        <Search size={17} className="shrink-0 text-neutral-500 dark:text-neutral-400" />
                        <input type="text" inputMode="search" aria-label="Cari judul atau isi catatan" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari judul atau isi catatan…" className="min-w-0 flex-1 py-2 text-base outline-none sm:text-sm" />
                        {search && (
                            <button type="button" aria-label="Hapus pencarian" onClick={() => setSearch('')} className="grid size-9 shrink-0 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800">
                                <X size={16} />
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-2 @2xl:ml-auto">
                        <Select value={sort} onValueChange={(value) => setSort(value as SortOrder)}>
                            <SelectTrigger aria-label="Urutkan catatan" className="flex-1 @2xl:w-auto">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="updated">Terakhir diubah</SelectItem>
                                <SelectItem value="created">Terbaru dibuat</SelectItem>
                                <SelectItem value="title">Judul A–Z</SelectItem>
                            </SelectContent>
                        </Select>
                        <div role="group" aria-label="Tampilan catatan" className="flex shrink-0 rounded-lg border border-neutral-300 bg-white p-0.5 dark:border-neutral-700 dark:bg-neutral-900">
                            <button type="button" aria-label="Tampilan kartu" title="Tampilan kartu" aria-pressed={view === 'grid'} onClick={() => setView('grid')} className={viewButton}><LayoutGrid size={17} /></button>
                            <button type="button" aria-label="Tampilan daftar" title="Tampilan daftar" aria-pressed={view === 'list'} onClick={() => setView('list')} className={viewButton}><List size={18} /></button>
                        </div>
                    </div>
                </div>
            )}

            {query && <p role="status" className="text-sm text-neutral-600 dark:text-neutral-400">{results.length} catatan ditemukan</p>}

            {results.length ? (
                <ul className={view === 'grid' ? 'grid grid-cols-1 gap-4 @lg:grid-cols-2 @5xl:grid-cols-3' : 'grid gap-2'}>
                    {results.map(({ note, title, content }) => (
                        <li key={note.id} className="min-w-0">
                            <button type="button" disabled={creating} onClick={() => onOpen(note.id)} className={`group flex h-full w-full min-w-0 rounded-xl border border-neutral-200 bg-white text-left hover:border-neutral-400 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-600 ${view === 'grid' ? 'min-h-48 flex-col gap-3 p-4 sm:p-5' : 'items-center gap-3 px-3 py-2.5 sm:px-4'}`}>
                                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"><FileText size={17} /></span>
                                <span className={`flex min-w-0 flex-1 flex-col gap-1 ${view === 'grid' ? 'w-full' : ''}`}>
                                    <span className="truncate text-sm font-semibold" title={title}>{title}</span>
                                    <span className={`text-xs leading-5 wrap-anywhere text-neutral-600 dark:text-neutral-400 ${view === 'grid' ? 'line-clamp-3' : 'line-clamp-1'}`}>{content ? content.slice(0, 240) + (content.length > 240 ? '…' : '') : 'Belum ada isi.'}</span>
                                </span>
                                <span className={`flex shrink-0 items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 ${view === 'grid' ? 'w-full border-t border-neutral-100 pt-3 dark:border-neutral-800' : ''}`}>
                                    <span className={`items-center gap-1.5 ${view === 'grid' ? 'flex' : 'hidden sm:flex'}`}>
                                        <CalendarDays size={14} />
                                        <time dateTime={note.updated_at}>{formatFriendlyDate(note.updated_at)}</time>
                                    </span>
                                    <ChevronRight size={15} className="ml-auto text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-100" />
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="grid justify-items-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-white px-4 py-12 text-center dark:border-neutral-700 dark:bg-neutral-900">
                    <span className="grid size-11 place-items-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">{query ? <Search size={20} /> : <FileText size={20} />}</span>
                    <h2 className="text-base font-semibold">{query ? 'Tidak ada catatan yang cocok' : 'Belum ada catatan'}</h2>
                    {query && <button type="button" onClick={() => setSearch('')} className="min-h-11 rounded-md px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800">Reset pencarian</button>}
                </div>
            )}
        </section>
    );
}
