# Fitur 4: Manajemen Catatan (CRUD Notes)

[← Kembali ke Daftar Dokumentasi](./README.md)

## Ringkasan Fitur

Fitur inti dari **Noted** adalah pengelolaan catatan pribadi pengguna (*Create, Read, Update, Delete*). Setiap catatan terikat secara eksklusif pada satu pengguna (`user_id`) dan mendukung penyimpanan isi catatan dalam bentuk struktur JSON (`array`), sehingga kompatibel dengan *block-based* atau *rich-text editor* modern (seperti TipTap, ProseMirror, Editor.js, atau BlockNote).

### File Terkait
- **Route**: `routes/api.php` (`Route::apiResource('notes', NoteController::class)` & `/note/{id}`)
- **Controller**: `app/Http/Controllers/NoteController.php`
- **Repository**: `app/Repositories/BaseRepo.php`, `app/Repositories/NoteRepo.php`
- **Model**: `app/Models/Note.php`
- **Migration**: `database/migrations/2026_09_25_025205_create_notes_table.php`

---

## Arsitektur & Isolasi Data

```mermaid
sequenceDiagram
    actor User as Authenticated User
    participant Ctrl as NoteController
    participant Repo as NoteRepo
    participant Model as Note Model (SQLite/DB)

    User->>Ctrl: HTTP Request + Bearer Token
    Ctrl->>Ctrl: Ambil $request->user()->id
    Ctrl->>Repo: Panggil method dengan parameter ($userId, ...)
    Repo->>Model: Query selalu difilter WHERE user_id = $userId
    alt Catatan ditemukan & milik user
        Model-->>Repo: Instance / Collection Note (content di-cast ke array)
        Repo-->>Ctrl: Data Note
        Ctrl-->>User: 200 / 201 JSON Response
    else Catatan tidak ada atau milik user lain
        Model-->>Ctrl: ModelNotFoundException (findOrFail)
        Ctrl-->>User: 404 Not Found JSON
    end
```

### Desain Penting
1. **Repository Pattern**: `NoteController` tidak mengakses model `Note` secara langsung, melainkan melalui *dependency injection* `NoteRepo` (turunan `BaseRepo`).
2. **Isolasi Kepemilikan Ketat**: Seluruh operasi baca, ubah, dan hapus di `NoteRepo` menggunakan klausa `where('user_id', $userId)->findOrFail($id)`. Pengguna tidak dapat melihat atau memodifikasi catatan pengguna lain; percobaan akses ID milik pengguna lain otomatis menghasilkan `404 Not Found` (mencegah kebocoran eksistensi ID).
3. **JSON Content Casting**: Kolom `content` bertipe `json` di database dan di-cast sebagai `'array'` pada `App\Models\Note`, sehingga serialisasi dan deserialisasi JSON berlangsung otomatis tanpa `json_encode`/`json_decode` manual.
4. **Cascade On Delete**: Foreign key `user_id` memiliki constraint `cascadeOnDelete()`, sehingga penghapusan akun pengguna otomatis membersihkan seluruh catatannya.

---

## Spesifikasi Endpoint

Seluruh endpoint di bawah ini wajib menyertakan header:
- `Accept: application/json`
- `Authorization: Bearer <token>`

---

### 1. Ambil Daftar Catatan Pengguna
Mengambil seluruh catatan milik pengguna yang sedang login, diurutkan dari yang terakhir diperbarui (`updated_at DESC`).

- **Endpoint**: `GET /api/notes`
- **Handler**: `NoteController@index` → `NoteRepo::getUserNotes()`

#### Respons Sukses (`200 OK`)
Mengembalikan JSON array berisi daftar objek catatan:
```json
[
  {
    "id": 2,
    "user_id": 1,
    "title": "Catatan Rapat Sprint",
    "content": {
      "type": "doc",
      "content": [
        {
          "type": "paragraph",
          "content": [{ "type": "text", "text": "Agenda pembahasan API." }]
        }
      ]
    },
    "created_at": "2026-09-25T03:10:00.000000Z",
    "updated_at": "2026-09-25T05:00:00.000000Z"
  },
  {
    "id": 1,
    "user_id": 1,
    "title": "Untitled Note",
    "content": null,
    "created_at": "2026-09-25T03:00:00.000000Z",
    "updated_at": "2026-09-25T03:00:00.000000Z"
  }
]
```

---

### 2. Buat Catatan Baru
Membuat catatan baru untuk pengguna yang sedang login.

- **Endpoint**: `POST /api/notes`
- **Handler**: `NoteController@store` → `NoteRepo::createNote()`

#### Parameter Body
| Field | Tipe | Wajib | Nilai Default | Keterangan |
| :--- | :--- | :---: | :--- | :--- |
| `title` | `string\|null` | Tidak | `"Untitled Note"` | Jika tidak dikirim atau bernilai `null`, otomatis diisi `"Untitled Note"` menggunakan operator `??` |
| `content` | `object\|array\|null` | Tidak | `null` | Struktur JSON bebas sesuai format editor frontend |

#### Contoh Request
```json
{
  "title": "Ide Fitur Baru",
  "content": {
    "blocks": [
      { "type": "header", "text": "Daftar Ide" },
      { "type": "paragraph", "text": "Menambahkan fitur pencarian catatan." }
    ]
  }
}
```

#### Respons Sukses (`201 Created`)
```json
{
  "user_id": 1,
  "title": "Ide Fitur Baru",
  "content": {
    "blocks": [
      { "type": "header", "text": "Daftar Ide" },
      { "type": "paragraph", "text": "Menambahkan fitur pencarian catatan." }
    ]
  },
  "updated_at": "2026-09-25T06:00:00.000000Z",
  "created_at": "2026-09-25T06:00:00.000000Z",
  "id": 3
}
```

---

### 3. Ambil Detail Satu Catatan
Mengambil detail spesifik satu catatan berdasarkan ID catatan milik pengguna aktif.

- **Endpoint Utama**: `GET /api/notes/{note}`
- **Endpoint Alias**: `GET /api/note/{id}` *(mengarah ke method `show` yang sama)*
- **Handler**: `NoteController@show` → `NoteRepo::getNote()`

#### Parameter Path
| Parameter | Tipe | Keterangan |
| :--- | :--- | :--- |
| `note` / `id` | `integer` | ID unik catatan |

#### Respons Sukses (`200 OK`)
Mengembalikan objek catatan tunggal (struktur sama dengan elemen pada daftar catatan).

#### Respons Gagal (`404 Not Found`)
Dikembalikan apabila ID catatan tidak ditemukan atau dimiliki oleh pengguna lain.

---

### 4. Perbarui Catatan
Memperbarui `title` dan/atau `content` dari catatan yang sudah ada.

- **Endpoint**: `PUT /api/notes/{note}` atau `PATCH /api/notes/{note}`
- **Handler**: `NoteController@update` → `NoteRepo::updateNote()`

#### Parameter Body
Hanya field `title` dan `content` yang diambil melalui `$request->only('title', 'content')`. Jika salah satu tidak dikirim pada request `PATCH`, hanya field yang dikirim yang akan diperbarui di database.

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `title` | `string\|null` | Tidak | Judul catatan baru |
| `content` | `object\|array\|null` | Tidak | Konten JSON catatan baru |

#### Contoh Request
```json
{
  "title": "Ide Fitur Baru (Updated)"
}
```

#### Respons Sukses (`200 OK`)
Mengembalikan objek catatan lengkap setelah diperbarui beserta `updated_at` terbaru.

---

### 5. Hapus Catatan
Menghapus catatan secara permanen (*hard delete*) dari database.

- **Endpoint**: `DELETE /api/notes/{note}`
- **Handler**: `NoteController@destroy` → `NoteRepo::deleteNote()`

#### Respons Sukses (`200 OK`)
```json
{
  "message": "Catatan berhasil dihapus"
}
```

#### Respons Gagal (`404 Not Found`)
Dikembalikan apabila catatan tidak ditemukan atau bukan milik pengguna yang sedang login.

---

## Catatan Analisa & Rekomendasi Fitur Catatan
1. **Validasi Input**: Saat ini belum ada validasi di `NoteController::store()` dan `update()`. Disarankan membuat `StoreNoteRequest` / `UpdateNoteRequest` untuk memastikan `title` bertipe string (`max:255`) dan `content` bertipe `array`.
2. **Type-Hint Parameter Route**: Parameter `$id` pada `NoteController` bertipe `int $id`. Jika client mengirim parameter non-numerik seperti `GET /api/notes/abc`, PHP akan melempar `TypeError` (`500`) sebelum mencapai `findOrFail`. Menambahkan `->whereNumber('note')` pada route atau menggunakan Route Model Binding dengan Policy akan membuat respons error menjadi `404` yang lebih bersih.
3. **Soft Deletes & Trash**: Saat ini penghapusan bersifat permanen (`$note->delete()`). Jika aplikasi membutuhkan fitur *Trash / Recycle Bin*, model `Note` dapat ditambahkan trait `SoftDeletes`.
4. **Paginasi & Pencarian**: Endpoint `GET /api/notes` belum mendukung query pencarian (`?q=...`) maupun paginasi (`?page=...`).
