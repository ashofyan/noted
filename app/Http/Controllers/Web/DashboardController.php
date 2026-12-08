<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Repositories\NoteRepo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly NoteRepo $noteRepo) {}

    public function __invoke(Request $request): Response
    {
        return Inertia::render('Dashboard', [
            'notes' => $this->noteRepo->getUserNotes($request->user()->id),
        ]);
    }
}
