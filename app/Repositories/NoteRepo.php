<?php

namespace App\Repositories;

use App\Models\Note;

class NoteRepo extends BaseRepo
{
    public function __construct(Note $model)
    {
        parent::__construct($model);
    }

    public function getUserNotes(int $userId)
    {
        return $this->model->where('user_id', $userId)->latest('updated_at')->get();
    }

    public function getNote(int $userId, int $id)
    {
        return $this->model->where('user_id', $userId)->findOrFail($id);
    }

    public function createNote(int $userId, array $data)
    {
        return $this->model->create([
            'user_id' => $userId,
            'title' => $data['title'] ?? 'Untitled Note',
            'content' => $data['content'] ?? null,
        ]);
    }

    public function updateNote(int $userId, int $id, array $data)
    {
        $note = $this->model->where('user_id', $userId)->findOrFail($id);
        $note->update($data);

        return $note;
    }

    public function deleteNote(int $userId, int $id): bool
    {
        $note = $this->model->where('user_id', $userId)->findOrFail($id);

        return (bool) $note->delete();
    }
}
