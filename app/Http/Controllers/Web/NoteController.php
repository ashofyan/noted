<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Requests\Web\StoreNoteRequest;
use App\Http\Requests\Web\UpdateNoteRequest;
use App\Repositories\NoteRepo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    public function __construct(private readonly NoteRepo $noteRepo) {}

    public function store(StoreNoteRequest $request): RedirectResponse
    {
        $this->noteRepo->createNote($request->user()->id, $request->validated());

        return back()->with('success', 'Catatan berhasil dibuat.');
    }

    public function update(UpdateNoteRequest $request, int $note): RedirectResponse
    {
        $this->noteRepo->updateNote($request->user()->id, $note, $request->validated());

        return back()->with('success', 'Catatan berhasil disimpan.');
    }

    public function destroy(Request $request, int $note): RedirectResponse
    {
        $this->noteRepo->deleteNote($request->user()->id, $note);

        return redirect()->route('dashboard')->with('success', 'Catatan berhasil dihapus.');
    }
}
